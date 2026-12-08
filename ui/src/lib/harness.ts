/**
 * Server-side bridge from OpenUI Studio to the HyperPipe DeepSeek harness
 * (/home/celos/hyperpipe-dsh, dsh v0.2.3-alpha.3 + HyperPipe-MCP3 ports).
 *
 * How it works: the bridge owns ONE long-lived `DeepSeekHarness` SDK client
 * (`@deepseek-ai/dsh-sdk-client`, loaded by absolute path from the harness
 * checkout — see getHarness). It is deliberately NOT a package.json
 * dependency of this app: a file:/symlink install makes the production
 * bundler crawl the whole harness monorepo through the link (observed:
 * `next build` wedged at ~0 CPU). Loaded from its real location, the
 * client's own resolution of the dsh executable and the SDK protocol
 * package works exactly as it does inside the monorepo. The SDK spawns
 * the harness
 * runtime as a child process of this Next.js server and speaks newline
 * JSON-RPC over its stdio: no HTTP, no web token, no cookie. The only
 * credential in play is the DeepSeek API key inside the harness's own
 * credential store under DSH_HOME — entered in the dsh app by the user,
 * never read by this code and never sent to the browser.
 *
 * A Studio chat thread maps to one harness Session: the session id is a
 * hash of the thread's first user message, so follow-up turns in the same
 * thread continue the same Session inside the shared runtime process.
 *
 * The OpenLang hand-off: the harness session's working directory is a
 * dedicated Studio workspace whose AGENTS.md carries Studio's generated
 * OpenUI system prompt (the same `generateSystemPrompt` output the legacy
 * LangGraph agent used). dsh's agent-instructions plugin loads AGENTS.md
 * from the session cwd, so the harness agent is instructed with Studio's
 * library spec and answers in OpenLang the Studio renderer renders.
 *
 * Configuration (server env only):
 *   STUDIO_AGENT_BACKEND  "harness" (default) | "langgraph" (legacy agent)
 *   STUDIO_DSH_PROFILE    dsh profile for the SDK runtime (default "studio";
 *                         see ui/harness-profile/ for the staged profile)
 *   DSH_HOME              harness home (default ~/.dsh)
 *   STUDIO_DSH_WORKSPACE  session cwd / AGENTS.md home
 *                         (default ~/hyperpipe-dsh/studio-workspace)
 *   STUDIO_DSH_MODEL      optional model override for SDK sessions
 *   STUDIO_DSH_SDK_PATH   built SDK client entry to load
 *                         (default /home/celos/hyperpipe-dsh/deepseek-harness/packages/sdk/client/lib/index.js)
 */
import { getLlmConfig } from "@/lib/llm-config";
import { harnessRpc, type RpcResult } from "@/lib/harnessRpc";
import {
  getSessionPermission,
  getSessionRoute,
  setSessionPermission,
  setSessionRoute,
  type SessionRoute,
} from "@/lib/sessionRoutes";
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

/** Minimal structural view of the SDK session handle this bridge uses. */
interface HarnessSessionLike {
  run(
    input: string,
    options?: {
      onNotification?: (notification: {
        method: string;
        params: Record<string, unknown>;
      }) => void;
    },
  ): Promise<{ finalResponse: string; finishReason: string | null }>;
}

/** Minimal structural view of `@deepseek-ai/dsh-sdk-client`'s DeepSeekHarness. */
interface DeepSeekHarnessLike {
  start(): Promise<void>;
  session(id: string): HarnessSessionLike;
  resumeSession(
    id: string,
    options?: { permissionMode?: string },
  ): Promise<HarnessSessionLike>;
  close(): Promise<void>;
}

/** A provider route for the SDK child: the initialize route is what every
 * session the child creates or resumes is stamped with (see
 * applySessionModelPick). */
export type HarnessRoute = SessionRoute;

export function harnessWorkspaceDir(): string {
  return (
    process.env.STUDIO_DSH_WORKSPACE ??
    join(homedir(), "hyperpipe-dsh", "studio-workspace")
  );
}

export function harnessDshHome(): string {
  return process.env.DSH_HOME ?? join(homedir(), ".dsh");
}

export function harnessProfile(): string {
  return process.env.STUDIO_DSH_PROFILE ?? "studio";
}

/**
 * Provider/model route the Studio header shows, split for the SDK initialize
 * handshake. The SDK runtime forces its initialize route onto every session it
 * creates or resumes, so this route must be handed to the SDK - otherwise the
 * session runs the SDK's DeepSeek defaults while the header shows something
 * else. `opencode/deepseek-v4.1-flash-free` -> `{ provider: "opencode",
 * model: "deepseek-v4.1-flash-free" }`. A model without a provider prefix
 * keeps the SDK's provider default.
 */
export function studioHarnessRoute(): HarnessRoute | undefined {
  const raw = (process.env.STUDIO_DSH_MODEL ?? getLlmConfig().model ?? "").trim();
  if (!raw) return undefined;
  const slash = raw.indexOf("/");
  if (slash <= 0 || slash === raw.length - 1) return undefined;
  return { provider: raw.slice(0, slash), model: raw.slice(slash + 1) };
}

const routeKeyOf = (route: HarnessRoute | undefined): string =>
  route
    ? `${route.provider}/${route.model}#${route.reasoningEffort ?? ""}`
    : "";

/**
 * Flatten a chat message's content to text. Studio sends plain strings today,
 * but LangChain-style content-block arrays (`[{type:"text",text:"..."}]`) are
 * valid on the wire; the harness prompt needs one string either way.
 */
export function messageContentText(content: unknown): string {
  if (typeof content === "string") return content;
  if (Array.isArray(content)) {
    return content
      .map((block) => {
        if (typeof block === "string") return block;
        const b = block as { type?: string; text?: string } | null;
        if (b && typeof b.text === "string") return b.text;
        return b === null ? "" : JSON.stringify(b);
      })
      .filter((part) => part.length > 0)
      .join("");
  }
  return content === undefined || content === null ? "" : JSON.stringify(content);
}

/**
 * Stable harness Session id for one Studio thread (hash of its first user
 * message). Plain-string content hashes exactly as before, so existing
 * sessions keep resolving. Non-string content (content-block arrays, objects)
 * is canonicalized to JSON instead of being passed to the hash raw: hashing
 * it used to throw a TypeError, and falling back to a shared sentinel made
 * every such thread collide on one harness Session.
 */
export function studioSessionId(firstUserContent: unknown): string {
  const canonical =
    typeof firstUserContent === "string"
      ? firstUserContent
      : `\u0000json:${(() => {
          try {
            return JSON.stringify(firstUserContent) ?? "null";
          } catch {
            return String(firstUserContent);
          }
        })()}`;
  return (
    "studio-" +
    createHash("sha256").update(canonical).digest("hex").slice(0, 32)
  );
}

let harnessPromise: Promise<DeepSeekHarnessLike> | undefined;
let activeHarness: DeepSeekHarnessLike | undefined;
let activeRouteKey: string | undefined;
/** Per-session route recorded by a seat pick; overrides the env route for
 * the next child build. Set explicitly by every turn and pick. */
let routeOverride: HarnessRoute | undefined;
let routeSwitch: Promise<void> | undefined;
let inFlightTurns = 0;
let shutdownHooked = false;

/** Drop the cached harness so the next request starts a fresh one. */
function resetHarness(close?: DeepSeekHarnessLike): void {
  harnessPromise = undefined;
  activeHarness = undefined;
  activeRouteKey = undefined;
  liveSessions.clear();
  if (close) void close.close().catch(() => undefined);
}

/** Close the harness child (dsh) on server shutdown; registered once. */
function hookShutdown(): void {
  if (shutdownHooked) return;
  shutdownHooked = true;
  const closeNow = () => {
    const p = harnessPromise;
    harnessPromise = undefined;
    void p?.then((h) => h.close()).catch(() => undefined);
  };
  process.once("exit", closeNow);
  for (const sig of ["SIGTERM", "SIGINT"] as const) {
    process.once(sig, () => {
      const p = harnessPromise;
      harnessPromise = undefined;
      const done = () => {
        // Re-raise default behavior only if nobody else handles the signal.
        if (process.listenerCount(sig) === 0) process.kill(process.pid, sig);
      };
      if (!p) return done();
      void p
        .then((h) => h.close())
        .catch(() => undefined)
        .finally(done);
      setTimeout(done, 3000).unref();
    });
  }
}

/**
 * Rebuild the SDK child when the Studio route changed. The runtime forces its
 * initialize route onto every session it creates or resumes, so a running child
 * pins the old model. Skipped while a turn is in flight (closing the child then
 * would kill it): the first turn after it settles applies the new route.
 */
async function ensureHarnessRoute(): Promise<void> {
  const wanted = routeKeyOf(routeOverride ?? studioHarnessRoute());
  if (!harnessPromise || activeRouteKey === wanted || inFlightTurns > 0) return;
  routeSwitch ??= (async () => {
    const old = activeHarness;
    resetHarness();
    await old?.close().catch(() => undefined);
  })().finally(() => {
    routeSwitch = undefined;
  });
  await routeSwitch;
}

async function getHarness(): Promise<DeepSeekHarnessLike> {
  hookShutdown();
  await ensureHarnessRoute();
  const route = routeOverride ?? studioHarnessRoute();
  const wantedKey = routeKeyOf(route);
  const attempt = (harnessPromise ??= (async () => {
    // Absolute-path file URL on purpose: the SDK client is loaded at
    // runtime from the harness checkout, never bundled and never linked
    // into this app's node_modules (see the header note).
    const sdkPath =
      process.env.STUDIO_DSH_SDK_PATH ??
      [
        join(homedir(), "tools/dsh-sdk/node_modules/@deepseek-ai/dsh-sdk-client/lib/index.js"),
        join(homedir(), "hyperpipe-dsh/deepseek-harness/packages/sdk/client/lib/index.js"),
      ].find((p) => existsSync(p)) ??
      join(homedir(), "tools/dsh-sdk/node_modules/@deepseek-ai/dsh-sdk-client/lib/index.js");
    const mod = (await import(
      /* webpackIgnore: true */ pathToFileURL(sdkPath).href
    )) as {
      DeepSeekHarness: new (options: Record<string, unknown>) => DeepSeekHarnessLike;
    };
    // The SDK child inherits this process's env; hand it a DeepSeek key
    // unless one is already set. Key source matters more than the base URL:
    // when Studio itself points at a local model (Ollama), a DeepSeek key
    // read from the dsh credentials is still the harness's only credential.
    if (!process.env.DEEPSEEK_API_KEY) {
      const cfg = getLlmConfig();
      if (
        cfg.apiKey &&
        !cfg.model.startsWith("opencode/") &&
        !cfg.baseUrl.includes("127.0.0.1:3460") &&
        (cfg.keySource === "dsh-credentials" || /deepseek/i.test(cfg.baseUrl))
      ) {
        process.env.DEEPSEEK_API_KEY = cfg.apiKey;
      }
    }
    // Mirror for OpenCode: the profile provider declares
    // apiKeyEnv: "OPENCODE_API_KEY"; hand the SDK child the resolved
    // OpenCode credential (getLlmConfig resolves it from the dsh
    // credentials store for OpenCode selections) unless one is already
    // set. In-process only — never logged, never written to a file.
    if (!process.env.OPENCODE_API_KEY) {
      const cfg = getLlmConfig();
      if (
        cfg.apiKey &&
        (cfg.model.startsWith("opencode/") ||
          cfg.baseUrl.includes("opencode.ai") ||
          cfg.baseUrl.includes("127.0.0.1:3460"))
      ) {
        process.env.OPENCODE_API_KEY = cfg.apiKey;
      }
    }
    const workspace = harnessWorkspaceDir();
    const build = (r: HarnessRoute | undefined) =>
      new mod.DeepSeekHarness({
        profile: harnessProfile(),
        dshHome: harnessDshHome(),
        cwd: workspace,
        processCwd: workspace,
        initializeTimeoutMs: Number(process.env.STUDIO_DSH_INIT_TIMEOUT_MS ?? 120000),
        ...(r
          ? {
              provider: r.provider,
              model: r.model,
              ...(r.reasoningEffort
                ? { reasoningEffort: r.reasoningEffort }
                : {}),
            }
          : process.env.STUDIO_DSH_MODEL
            ? { model: process.env.STUDIO_DSH_MODEL }
            : {}),
      });
    const harness = build(route);
    try {
      await harness.start();
    } catch (e) {
      await harness.close().catch(() => undefined);
      // No silent fallback: when a route is configured and the runtime
      // cannot start on it, the turn fails honestly instead of silently
      // running on the SDK default route — a different model than the one
      // the config (and the header) names.
      throw e;
    }
    activeHarness = harness;
    activeRouteKey = wantedKey;
    // If the SDK child dies later, forget it so the next request restarts.
    const emitter = harness as unknown as {
      on?: (ev: string, cb: () => void) => void;
    };
    for (const ev of ["exit", "close", "error"]) {
      try {
        emitter.on?.(ev, () => {
          if (harnessPromise === attempt) resetHarness();
        });
      } catch {
        /* not an emitter */
      }
    }
    return harness;
  })());
  try {
    return await attempt;
  } catch (e) {
    if (harnessPromise === attempt) harnessPromise = undefined;
    throw e;
  }
}

const liveSessions = new Set<string>();
let workspacePromise: Promise<void> | undefined;
let workspaceContent: string | undefined;

/**
 * Write the Studio workspace's AGENTS.md (the OpenLang hand-off) when its
 * content changed. Called before a turn so the harness session that starts
 * in this cwd picks up the current library prompt. A failed write is not
 * cached: the next turn retries instead of failing forever.
 */
export async function ensureStudioWorkspace(openUiPrompt: string): Promise<void> {
  if (workspacePromise && workspaceContent === openUiPrompt) {
    return workspacePromise;
  }
  const attempt = (async () => {
    const dir = harnessWorkspaceDir();
    await mkdir(dir, { recursive: true });
    const target = join(dir, "AGENTS.md");
    const existing = await readFile(target, "utf8").catch(() => "");
    if (existing !== openUiPrompt) {
      await writeFile(target, openUiPrompt, "utf8");
    }
  })();
  workspacePromise = attempt;
  workspaceContent = openUiPrompt;
  try {
    await attempt;
  } catch (e) {
    if (workspacePromise === attempt) {
      workspacePromise = undefined;
      workspaceContent = undefined;
    }
    throw e;
  }
}

/** Extract the assistant text of one `assistant/message` session event. */
function assistantTextOf(event: unknown): string {
  const e = event as {
    type?: string;
    data?: {
      message?: { content?: string | { type?: string; text?: string }[] };
    };
  };
  if (e?.type !== "assistant/message") return "";
  const content = e.data?.message?.content;
  if (typeof content === "string") return content;
  return (content ?? [])
    .filter((b) => b?.type === "text" && typeof b.text === "string")
    .map((b) => b.text as string)
    .join("");
}

/** Provider-reported facts about one `assistant/message` event: the model
 * that actually served it and its real usage, exactly as the runtime
 * recorded them. Phase-2 convergence (Agent AR): the chat stream's Token
 * Lab tap reads the served model and usage off the stream, and this is
 * their source — the runtime's own record, never an estimate. Usage is
 * normalized to the token-meter's accounting: input includes cache
 * read/write tokens, total is input + output. */
export interface HarnessAssistantMeta {
  provider?: string;
  model?: string;
  usage?: { inputTokens: number; outputTokens: number; totalTokens: number };
}

function assistantMetaOf(event: unknown): HarnessAssistantMeta | null {
  const e = event as {
    type?: string;
    data?: {
      usage?: Record<string, unknown>;
      provider?: unknown;
      model?: unknown;
      message?: {
        provider?: unknown;
        model?: unknown;
        usage?: Record<string, unknown>;
        source?: { provider?: unknown; model?: unknown };
      };
    };
  };
  if (e?.type !== "assistant/message") return null;
  const message = e.data?.message;
  const rawUsage =
    e.data?.usage && typeof e.data.usage === "object"
      ? e.data.usage
      : message?.usage;
  let usage: HarnessAssistantMeta["usage"];
  if (rawUsage && typeof rawUsage === "object") {
    const num = (...keys: string[]) => {
      for (const k of keys) {
        const v = rawUsage[k];
        if (typeof v === "number" && Number.isFinite(v)) return v;
      }
      return undefined;
    };
    const input = num("inputTokens", "input");
    const output = num("outputTokens", "output");
    if (input !== undefined || output !== undefined) {
      const cache =
        (num("cacheReadTokens", "cacheRead") ?? 0) +
        (num("cacheWriteTokens", "cacheWrite") ?? 0);
      const inputTokens = (input ?? 0) + cache;
      const outputTokens = output ?? 0;
      usage = {
        inputTokens,
        outputTokens,
        totalTokens: inputTokens + outputTokens,
      };
    }
  }
  // The served model is recorded on the message's source (the runtime's
  // own per-message serving record); direct fields are fallbacks.
  const provider =
    typeof message?.source?.provider === "string"
      ? message.source.provider
      : typeof message?.provider === "string"
        ? message.provider
        : typeof e.data?.provider === "string"
          ? (e.data.provider as string)
          : undefined;
  const model =
    typeof message?.source?.model === "string"
      ? message.source.model
      : typeof message?.model === "string"
        ? message.model
        : typeof e.data?.model === "string"
          ? (e.data.model as string)
          : undefined;
  if (!provider && !model && !usage) return null;
  return { provider, model, usage };
}

/** Flatten a tool result's content blocks into displayable text. */
function toolContentText(content: unknown): string {
  if (typeof content === "string") return content;
  if (Array.isArray(content)) {
    return content
      .map((b) => {
        const block = b as { type?: string; text?: string };
        return block?.type === "text" && typeof block.text === "string"
          ? block.text
          : JSON.stringify(b);
      })
      .join("");
  }
  return content === undefined ? "" : JSON.stringify(content);
}

const MAX_TOOL_RESULT_CHARS = 32_000;

/**
 * Serialize child-lifecycle work — turns and pick applications. The SDK
 * child has ONE initialize route, so a route change for one session must
 * never land while another session's turn is running on the old child:
 * that turn would be served (and its session stamped) by the wrong
 * model, silently. Turns are user-paced in this app; serializing them
 * is the honest cost of per-session routes on this runtime.
 */
let turnChain: Promise<unknown> = Promise.resolve();
function enqueueChildWork<T>(fn: () => Promise<T>): Promise<T> {
  const run = turnChain.then(fn, fn);
  turnChain = run.catch(() => undefined);
  return run;
}

/** Find one model entry in the gateway's models/catalog value. */
function findCatalogEntry(
  catalog: unknown,
  provider: string,
  model: string,
): { reasoning?: { efforts?: { id?: string }[] } } | undefined {
  const groups =
    (catalog as { groups?: unknown[] } | null)?.groups ?? [];
  for (const g of groups) {
    const group = g as {
      provider?: string;
      id?: string;
      models?: { id?: string; reasoning?: { efforts?: { id?: string }[] } }[];
    };
    if ((group.provider ?? group.id) !== provider) continue;
    return (group.models ?? []).find((m) => m.id === model);
  }
  return undefined;
}

/**
 * Apply one seat model pick to a chat session (Phase-2 convergence).
 *
 * Why not session/selectModel: the SDK protocol has no such method, and
 * the gateway refuses writes to a session this child owns
 * (session/writer-held) — both proven live. What the SDK runtime DOES
 * honor is its initialize route: the SDK server replaces a session's
 * model selection with the client's route on every create/resume
 * (packages/sdk/server: "The initialized route replaces the restored
 * Session's model selection"). So a pick is validated against the
 * harness catalog, recorded in the app's session-bindings table, and
 * applied by rebuilding the child on the picked route and resuming the
 * session — the runtime then stamps the selection itself, before any
 * further turn. Unroutable picks (not in the catalog, or an effort the
 * model does not advertise) fail loudly and change nothing.
 */
export async function applySessionModelPick(pick: {
  sessionId: string;
  provider: string;
  model: string;
  reasoningEffort?: string;
}): Promise<RpcResult<unknown>> {
  if (!pick.sessionId || !pick.provider || !pick.model) {
    return {
      ok: false,
      error: {
        code: "studio/bad-pick",
        message:
          "A model pick needs a session, a provider and a model — nothing was changed.",
      },
    };
  }
  const cat = await harnessRpc("models/catalog");
  if (!cat.ok) {
    return {
      ok: false,
      error: {
        code: "studio/catalog-unreadable",
        message:
          "The harness model catalog could not be read — nothing was changed.",
      },
    };
  }
  const entry = findCatalogEntry(cat.value, pick.provider, pick.model);
  if (!entry) {
    return {
      ok: false,
      error: {
        code: "studio/no-route",
        message: `${pick.provider}/${pick.model} is not in the harness model catalog — the session was left unchanged.`,
      },
    };
  }
  if (pick.reasoningEffort) {
    const efforts = (entry.reasoning?.efforts ?? [])
      .map((e) => e.id)
      .filter((id): id is string => typeof id === "string");
    if (efforts.length > 0 && !efforts.includes(pick.reasoningEffort)) {
      return {
        ok: false,
        error: {
          code: "studio/effort-unsupported",
          message: `${pick.provider}/${pick.model} does not offer reasoning effort "${pick.reasoningEffort}" (it offers: ${efforts.join(", ")}) — nothing was changed.`,
        },
      };
    }
  }
  const route: HarnessRoute = {
    provider: pick.provider,
    model: pick.model,
    ...(pick.reasoningEffort
      ? { reasoningEffort: pick.reasoningEffort }
      : {}),
  };
  setSessionRoute(pick.sessionId, route);
  await enqueueChildWork(async () => {
    routeOverride = route;
    const old = activeHarness;
    resetHarness();
    await old?.close().catch(() => undefined);
    const harness = await getHarness();
    await harness.start();
    const permission = getSessionPermission(pick.sessionId);
    const resumed = await harness
      .resumeSession(
        pick.sessionId,
        permission ? { permissionMode: permission } : undefined,
      )
      .then(() => true)
      .catch(() => false);
    if (resumed) liveSessions.add(pick.sessionId);
  });
  return { ok: true, value: { selection: route } };
}

/**
 * Apply one permission-preset pick to a chat session. The SDK protocol's
 * only permission write is session/resume's permissionMode ("Configured
 * permission preset to persist before execution"), so the pick is
 * recorded in the bindings table and applied by resuming the session on
 * the child that owns it (rebuilding the child on the session's own
 * route first if a plain re-resume is refused — a resume also re-stamps
 * the model selection, so the child must be on the session's route
 * before any resume happens).
 */
export async function applySessionPermissionPick(pick: {
  sessionId: string;
  preset: string;
}): Promise<RpcResult<unknown>> {
  if (!pick.sessionId || !pick.preset) {
    return {
      ok: false,
      error: {
        code: "studio/bad-pick",
        message:
          "A permission pick needs a session and a preset — nothing was changed.",
      },
    };
  }
  const cat = await harnessRpc("permissionPresets/catalog");
  if (!cat.ok) {
    return {
      ok: false,
      error: {
        code: "studio/catalog-unreadable",
        message:
          "The permission preset catalog could not be read — nothing was changed.",
      },
    };
  }
  const value = cat.value as {
    options?: { value?: string }[];
    defaultOptions?: { value?: string }[];
  } | null;
  const ids = [...(value?.options ?? []), ...(value?.defaultOptions ?? [])]
    .map((o) => o.value)
    .filter((v): v is string => typeof v === "string");
  if (ids.length > 0 && !ids.includes(pick.preset)) {
    return {
      ok: false,
      error: {
        code: "studio/no-preset",
        message: `Unknown permission preset "${pick.preset}" (the catalog offers: ${[...new Set(ids)].join(", ")}) — nothing was changed.`,
      },
    };
  }
  setSessionPermission(pick.sessionId, pick.preset);
  const outcome = await enqueueChildWork(async () => {
    routeOverride = getSessionRoute(pick.sessionId);
    let lastError = "";
    const attempt = async (h: DeepSeekHarnessLike) =>
      h
        .resumeSession(pick.sessionId, { permissionMode: pick.preset })
        .then(() => true)
        .catch((e) => {
          lastError = e instanceof Error ? e.message : String(e);
          return false;
        });
    const harness = await getHarness();
    await harness.start();
    if (await attempt(harness)) {
      liveSessions.add(pick.sessionId);
      return { applied: true, lastError };
    }
    const old = activeHarness;
    resetHarness();
    await old?.close().catch(() => undefined);
    const fresh = await getHarness();
    await fresh.start();
    if (await attempt(fresh)) {
      liveSessions.add(pick.sessionId);
      return { applied: true, lastError };
    }
    return { applied: false, lastError };
  });
  if (!outcome.applied) {
    return {
      ok: false,
      error: {
        code: "studio/permission-unapplied",
        message: `The permission preset "${pick.preset}" was recorded for this session, but the runtime refused to apply it on resume (${outcome.lastError || "no reason given"}); it is retried on the session's next turn.`,
      },
    };
  }
  return { ok: true, value: { preset: pick.preset } };
}

/**
 * Run one user turn on a harness Session (the exported entry point).
 * Serialized through the child-work chain and bound to the session's
 * recorded route: the child is (re)built on that route before the turn,
 * so the model that serves is the model the session's seat pick named —
 * or the app's configured default route when the session has no pick.
 */
export async function runHarnessTurn(args: {
  sessionId: string;
  text: unknown;
  route?: HarnessRoute;
  permissionMode?: string;
  onAssistantText: (text: string) => void;
  onAssistantMeta?: (meta: HarnessAssistantMeta) => void;
  onToolCall?: (call: { id: string; name: string; arguments: string }) => void;
  onToolResult?: (result: { id: string; content: string; isError: boolean }) => void;
}): Promise<{ finalResponse: string; finishReason: string | null }> {
  return enqueueChildWork(async () => {
    routeOverride = args.route;
    return runHarnessTurnOnChild(args);
  });
}

/**
 * Run one user turn on a harness Session, forwarding each completed
 * assistant message's text to `onAssistantText` as it is recorded. Falls
 * back to the run's finalResponse when no message event streamed (e.g. a
 * native command turn). Throws on transport/protocol failure — the caller
 * turns that into the SSE error frame.
 */
async function runHarnessTurnOnChild(args: {
  sessionId: string;
  text: unknown;
  route?: HarnessRoute;
  permissionMode?: string;
  onAssistantText: (text: string) => void;
  /** Fired for every assistant/message event, in order, BEFORE
   * onAssistantText for the same event, so the caller can stamp that
   * message's frames with the served model + real usage. */
  onAssistantMeta?: (meta: HarnessAssistantMeta) => void;
  onToolCall?: (call: { id: string; name: string; arguments: string }) => void;
  onToolResult?: (result: { id: string; content: string; isError: boolean }) => void;
}): Promise<{ finalResponse: string; finishReason: string | null }> {
  const text = messageContentText(args.text);
  // A consumer callback must never take down the harness run (its SSE
  // controller can already be cancelled by a client disconnect).
  const emit = (fn: (() => void) | undefined) => {
    try {
      fn?.();
    } catch {
      /* consumer-side failure: drop the frame, keep the turn alive */
    }
  };
  const harness = await getHarness();
  const once = async (h: DeepSeekHarnessLike) => {
    let streamed = false;
    const result = await h.session(args.sessionId).run(text, {
      onNotification: (notification) => {
        if (notification.method !== "session.event") return;
        const event = notification.params?.event as
          | {
              type?: string;
              data?: {
                callId?: string;
                name?: string;
                arguments?: unknown;
                message?: {
                  toolCallId?: string;
                  content?: unknown;
                  isError?: boolean;
                };
                error?: unknown;
              };
            }
          | undefined;
        if (event?.type === "tool/call") {
          const callArguments = event.data?.arguments;
          emit(() =>
            args.onToolCall?.({
              id: String(event.data?.callId ?? ""),
              name: String(event.data?.name ?? "tool"),
              arguments:
                typeof callArguments === "string"
                  ? callArguments
                  : JSON.stringify(callArguments ?? {}),
            }),
          );
          return;
        }
        if (event?.type === "tool/result") {
          const message = event.data?.message;
          const content = toolContentText(message?.content);
          emit(() =>
            args.onToolResult?.({
              id: String(message?.toolCallId ?? ""),
              content:
                content.length > MAX_TOOL_RESULT_CHARS
                  ? `${content.slice(0, MAX_TOOL_RESULT_CHARS)}\n… (truncated)`
                  : content,
              isError: Boolean(message?.isError ?? event.data?.error),
            }),
          );
          return;
        }
        const meta = assistantMetaOf(event);
        if (meta) emit(() => args.onAssistantMeta?.(meta));
        const assistantText = assistantTextOf(event);
        if (assistantText) {
          streamed = true;
          emit(() => args.onAssistantText(assistantText));
        }
      },
    });
    if (!streamed && result.finalResponse) {
      emit(() => args.onAssistantText(result.finalResponse));
    }
    if (!streamed && !result.finalResponse && result.finishReason === "error") {
      const ev = (result as { events?: { type?: string; data?: { reason?: { error?: { message?: string } } } }[] }).events ?? [];
      const msg = [...ev].reverse().find((e) => e.type === "turn/end")?.data?.reason?.error?.message;
      throw new Error(msg ?? "The harness turn failed.");
    }
    return result;
  };
  inFlightTurns++;
  try {
    // A thread's session persists in the harness home; after a Studio restart
    // it must be resumed before it accepts prompts. A new thread has nothing to
    // resume (the call rejects) and is simply created on its first prompt.
    if (!liveSessions.has(args.sessionId)) {
      await harness
        .resumeSession(
          args.sessionId,
          args.permissionMode
            ? { permissionMode: args.permissionMode }
            : undefined,
        )
        .catch(() => undefined);
      liveSessions.add(args.sessionId);
    }
    try {
      return await once(harness);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      if (/already exists/i.test(msg)) {
        // Session exists on disk but is not live in the runtime: resume, retry
        // once. A resume can itself reject when the session is already live
        // ("already exists"), in which case the retry below still works.
        await harness
        .resumeSession(
          args.sessionId,
          args.permissionMode
            ? { permissionMode: args.permissionMode }
            : undefined,
        )
        .catch(() => undefined);
        return await once(harness);
      }
      if (/closed|EPIPE|exited|not started|ECONNRESET|spawn/i.test(msg)) {
        // The SDK child likely died: reset so the next request restarts it.
        resetHarness(harness);
      }
      throw e;
    }
  } finally {
    inFlightTurns--;
  }
}
