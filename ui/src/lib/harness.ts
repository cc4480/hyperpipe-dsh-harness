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
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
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
  getWorkingDirectory(): Promise<string>;
  setWorkingDirectory(path: string): Promise<string>;
}

/** Minimal structural view of `@deepseek-ai/dsh-sdk-client`'s DeepSeekHarness. */
interface DeepSeekHarnessLike {
  start(): Promise<void>;
  session(id: string): HarnessSessionLike;
  resumeSession(id: string): Promise<HarnessSessionLike>;
  close(): Promise<void>;
}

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
export function studioHarnessRoute(): { provider: string; model: string } | undefined {
  const raw = (process.env.STUDIO_DSH_MODEL ?? getLlmConfig().model ?? "").trim();
  if (!raw) return undefined;
  const slash = raw.indexOf("/");
  if (slash <= 0 || slash === raw.length - 1) return undefined;
  return { provider: raw.slice(0, slash), model: raw.slice(slash + 1) };
}

const routeKeyOf = (route: { provider: string; model: string } | undefined): string =>
  route ? `${route.provider}/${route.model}` : "";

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
  const wanted = routeKeyOf(studioHarnessRoute());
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
  const route = studioHarnessRoute();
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
    const build = (r: { provider: string; model: string } | undefined) =>
      new mod.DeepSeekHarness({
        profile: harnessProfile(),
        dshHome: harnessDshHome(),
        cwd: workspace,
        processCwd: workspace,
        initializeTimeoutMs: Number(process.env.STUDIO_DSH_INIT_TIMEOUT_MS ?? 120000),
        ...(r
          ? { provider: r.provider, model: r.model }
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
 * Run one user turn on a harness Session, forwarding each completed
 * assistant message's text to `onAssistantText` as it is recorded. Falls
 * back to the run's finalResponse when no message event streamed (e.g. a
 * native command turn). Throws on transport/protocol failure — the caller
 * turns that into the SSE error frame.
 */
export async function runHarnessTurn(args: {
  sessionId: string;
  text: unknown;
  onAssistantText: (text: string) => void;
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
      await harness.resumeSession(args.sessionId).catch(() => undefined);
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
        await harness.resumeSession(args.sessionId).catch(() => undefined);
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

/**
 * Whether a session id already has a persisted record in the shared harness
 * store (DSH_HOME/sessions/<workspace-slug>/<session-id>/). The web gateway
 * resumes persisted sessions on demand, so a record on disk is all the
 * panels need \u2014 no runtime has to hold the session.
 */
async function studioSessionPersisted(sessionId: string): Promise<boolean> {
  const root = join(harnessDshHome(), "sessions");
  const slugs = await readdir(root).catch(() => [] as string[]);
  for (const slug of slugs) {
    const entries = await readdir(join(root, slug)).catch(() => [] as string[]);
    if (entries.includes(sessionId)) return true;
  }
  return false;
}

/** Resolve a harness Workspace registry id to its absolute path. */
async function workspacePathById(workspaceId: string): Promise<string | undefined> {
  try {
    const raw = await readFile(
      join(harnessDshHome(), "storages", "workspace.json"),
      "utf8",
    );
    const data = JSON.parse(raw) as {
      tables?: { workspaces?: Record<string, { path?: unknown }> };
    };
    const entry = data.tables?.workspaces?.[workspaceId];
    return entry && typeof entry.path === "string" && entry.path.length > 0
      ? entry.path
      : undefined;
  } catch {
    return undefined;
  }
}

const materializing = new Map<
  string,
  Promise<{ materialized: boolean; workspace?: string }>
>();

/**
 * Materialize a Studio thread's harness Session in the shared store.
 *
 * The id is derived (a hash of the thread's first user message), but until
 * now nothing ever created the record: chat runs on the langgraph backend,
 * so the turn path that creates sessions on first prompt never executes,
 * and every panel bound to the id failed with session/not-found. The SDK
 * runtime creates a session on a working-directory operation (no prompt,
 * no model turn), which is the creation path used here: resume when a
 * record exists, otherwise create \u2014 in the workspace staged by the seat's
 * workspace pick when one is supplied (creation-time only; an existing
 * session keeps the workspace it was created in), else the Studio
 * workspace the SDK child runs in.
 *
 * The SDK child is released afterwards: the web gateway resumes the
 * persisted session on demand, and a session held live by the SDK runtime
 * would be occupied. In langgraph mode nothing else uses the child; the
 * next materialization or harness turn restarts it.
 */
export async function ensureStudioSession(
  sessionId: string,
  workspaceId?: string | null,
): Promise<{ materialized: boolean; workspace?: string }> {
  if (await studioSessionPersisted(sessionId)) {
    return { materialized: true };
  }
  const pending = materializing.get(sessionId);
  if (pending) return pending;
  const attempt = (async () => {
    const target = workspaceId ? await workspacePathById(workspaceId) : undefined;
    const harness = await getHarness();
    try {
      await harness.resumeSession(sessionId).catch(() => undefined);
      const session = harness.session(sessionId);
      if (target) {
        const cwd = await session.setWorkingDirectory(target);
        return { materialized: true, workspace: cwd };
      }
      const cwd = await session.getWorkingDirectory();
      return { materialized: true, workspace: cwd };
    } finally {
      resetHarness(activeHarness);
    }
  })();
  materializing.set(sessionId, attempt);
  try {
    return await attempt;
  } finally {
    materializing.delete(sessionId);
  }
}
