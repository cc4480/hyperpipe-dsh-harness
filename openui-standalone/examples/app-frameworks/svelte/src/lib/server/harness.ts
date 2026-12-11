/**
 * Server-side bridge from the OpenUI standalone Svelte app to the HyperPipe
 * DeepSeek harness (/home/celos/hyperpipe-dsh, dsh v0.2.3-alpha.3).
 *
 * How it works: the bridge owns ONE long-lived `DeepSeekHarness` SDK client
 * (`@deepseek-ai/dsh-sdk-client`, loaded by absolute path from the harness
 * checkout — see getHarness). It is deliberately NOT a package.json
 * dependency of this app: a file:/symlink install makes the production
 * bundler crawl the whole harness monorepo through the link (observed in
 * the Studio integration: `next build` wedged at ~0 CPU for 11 minutes).
 * Loaded from its real location, the client's own resolution of the dsh
 * executable and the SDK protocol package works exactly as it does inside
 * the monorepo. The SDK spawns the harness runtime as a child process of
 * this server and speaks newline JSON-RPC over its stdio: no HTTP, no web
 * token, no cookie. The only credential in play is the DeepSeek API key
 * inside the harness's own credential store under DSH_HOME — entered in
 * the dsh app by the user, never read by this code and never sent to the
 * browser.
 *
 * Sessions use the harness's `codemode` profile, whose agents see exactly
 * TWO model-facing tools — `mcp__parrot__search` and `mcp__parrot__execute`
 * — mounted through dsh's own MCP bridge gate to the CodeMode gateway on
 * Parrot :8091, behind which sits the 5,333-tool catalog. No raw tool
 * schemas enter the model context. The profile MUST bundle
 * `@deepseek-ai/dsh-sdk-app` (the stdio JSON-RPC server) — without it the
 * SDK child boots but never answers `initialize` and the client times out
 * (measured: >180s; with the bundle present the same profile starts in
 * ~1–4s). And it must NOT bundle `@deepseek-ai/dsh-headless`: the
 * headless bundle's agent runtime cannot resolve the DeepSeek key from the
 * credentials store, so every turn fails MISSING_CREDENTIAL for provider
 * route deepseek-official (measured three times, including after the
 * bundle was repointed from the parrot-ai tree's alpha.2 to the hyperpipe
 * tree's alpha.3 — same failure). With headless removed from the bundles,
 * SDK sessions run the agent loop from dsh-base/dsh-sdk-app and the key
 * resolves from the store (proven: search + execute turns completing).
 * The profile also must NOT set agent-default-model: it was removed during
 * that diagnosis (it is not the cause — headless was — but the SDK default
 * model applies and the bridge carries reasoningEffort low instead).
 *
 * NODE VERSION: the SDK child runs under `process.execPath`, i.e. the same
 * Node as this server. dsh requires Node 24. The :5173 server currently
 * runs Node 20 — under it the child dies instantly (TransportClosedError,
 * exit 0, ~100ms). getHarness() fails fast with a plain-language error
 * when the server is not on Node 24; relaunch :5173 under Node 24 (see
 * harness-lane-DEPLOY.md) before using this lane.
 *
 * One OpenUI conversation maps to one harness Session: the session id is a
 * hash of the conversation's first user message, so follow-up turns in the
 * same thread continue the same Session inside the shared runtime process.
 *
 * The OpenLang hand-off: the harness session's working directory is a
 * dedicated OpenUI workspace whose AGENTS.md carries this app's generated
 * OpenUI system prompt (the same `generateSystemPrompt` output the
 * /api/chat route uses) plus HARNESS_ADDENDUM. dsh's agent-instructions
 * plugin loads AGENTS.md from the session cwd, so the harness agent is
 * instructed with this app's library spec and answers in OpenLang the
 * app's renderer renders.
 *
 * Configuration (server env only):
 *   OPENUI_DSH_PROFILE          dsh profile for SDK sessions (default "codemode")
 *   DSH_HOME                    harness home (default ~/.dsh)
 *   OPENUI_DSH_WORKSPACE        session cwd / AGENTS.md home
 *                               (default ~/hyperpipe-dsh/openui-workspace)
 *   OPENUI_DSH_MODEL            optional model override for SDK sessions
 *                               (default: the profile's own default model)
 *   OPENUI_DSH_REASONING_EFFORT reasoning effort for SDK sessions
 *                               (default "low" — the codemode profile used
 *                               to set this via an agent-default-model patch
 *                               entry, but that entry broke credential
 *                               lookup for SDK sessions (MISSING_CREDENTIAL)
 *                               and was removed 2026-12-04; the bridge
 *                               carries the setting instead. The profile must
 *                               NOT set agent-default-model.)
 *   OPENUI_DSH_INIT_TIMEOUT_MS  bound on the initial profile handshake
 *                               (default 120000 — the SDK default of 10000
 *                               is too short for a cold profile boot;
 *                               measured: codemode initialize alone can
 *                               take over 60s on first boot)
 *   OPENUI_DSH_SDK_PATH         built SDK client entry to load
 *                               (default /home/celos/hyperpipe-dsh/deepseek-harness/packages/sdk/client/lib/index.js)
 */
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";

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
  close(): Promise<void>;
}

/**
 * What the harness agent needs to know on top of the OpenLang system
 * prompt. Written into the session workspace's AGENTS.md together with the
 * generated prompt (see ensureOpenUiWorkspace).
 */
export const HARNESS_ADDENDUM = [
  "SCHEMA: the inline schema below covers the core dashboard components. For any other component, read openui-library.json in this workspace with pc_read_file — it is the complete schema.",
  "ORDER OF WORK: 1) search the catalog for the tool that gets the data. 2) execute it to gather LIVE data. 3) read the schema file only if you need a component outside the inline schema. 4) write the program from the live data.",
  "TOOL USE (CodeMode): your catalog tools are exactly two.",
  "- `mcp__parrot__search`: find tools in the 5,333-tool catalog. ALWAYS search first when a task needs a tool — never call a tool from memory, never guess a tool name.",
  "- `mcp__parrot__execute`: run a JavaScript program; inside it call `run(\"<tool>\", argv)` to invoke a catalog tool from the search result. Use it to check live state (listening ports, files, command output) and to gather the real numbers for the dashboard. If no dedicated tool exists for the data you need, gather it with execute anyway (for example, read /proc/net/tcp and /proc/net/tcp6 for listening ports) — never answer that there is no data without trying.",
  "- You may also read files in this workspace (pc_read_file, pc_search_files) — use them for the schema file above and for any workspace file the task needs. File use is READ-ONLY: never edit, create, or delete a file, and never create a schedule.",
  "- Never claim a tool ran or invent its output. If a call errors or times out, say so plainly and include the error.",
  "- Your final answer is ONLY the OpenUI Lang program for the dashboard — no prose before or after it. Build the dashboard from the tools' real output; every number in a KPI or table must come from tool output, the user's data, or the user's own message.",
].join("\n");

/**
 * Dashboard-core components whose full definitions ride inline in
 * AGENTS.md. Everything else stays in openui-library.json (see
 * ensureOpenUiWorkspace). Keep this list to the components a dashboard
 * normally needs; the route's checker still validates against the full
 * library, so a turn may use any component it reads from the file.
 */
const INLINE_SCHEMA_COMPONENTS = new Set([
  "Stack", "Col", "Row", "Grid", "FlexRow", "Box", "Section",
  "Card", "DashboardCard", "Dashboard",
  "Title", "Text", "TextContent", "Caption", "Divider", "Spacer",
  "Stat", "MetricStat", "Kpi", "Kpis", "KeyValue", "KeyValues",
  "Trend", "Progress", "ProgressBar", "Badge", "Alert",
  "DataTable", "SimpleTable", "Table",
  "Chart", "DataChart", "Donut", "Bars",
  "List", "ListItem", "Icon", "Link", "Markdown", "Code", "CodeBlock",
  "Button", "Image",
]);

export function harnessWorkspaceDir(): string {
  return (
    process.env.OPENUI_DSH_WORKSPACE ??
    join(homedir(), "hyperpipe-dsh", "openui-workspace")
  );
}

export function harnessDshHome(): string {
  return process.env.DSH_HOME ?? join(homedir(), ".dsh");
}

export function harnessProfile(): string {
  return process.env.OPENUI_DSH_PROFILE ?? "codemode";
}

/** Stable harness Session id for one OpenUI thread (hash of its first user message). */
export function harnessSessionId(firstUserText: string): string {
  return (
    "harness-" +
    createHash("sha256").update(firstUserText).digest("hex").slice(0, 32)
  );
}

let harnessPromise: Promise<DeepSeekHarnessLike> | undefined;

async function getHarness(): Promise<DeepSeekHarnessLike> {
  harnessPromise ??= (async () => {
    // Fail fast with a usable message when the server is on the wrong Node:
    // the SDK child inherits process.execPath, and dsh needs Node 24.
    const major = Number(process.version.slice(1).split(".")[0]);
    if (Number.isFinite(major) && major < 24) {
      throw new Error(
        `Harness lane needs Node 24 — this server runs ${process.version}. ` +
          `Relaunch :5173 under Node 24 (see harness-lane-DEPLOY.md).`,
      );
    }
    // Absolute path on purpose: the SDK client is loaded at runtime
    // from the harness checkout, never bundled and never linked into
    // this app's node_modules (see the header note). Loaded via
    // require(esm) — NOT dynamic import(): Vite's SSR module runner
    // rejects the SDK's import.meta.resolve, while Node's native ESM
    // loader (which require(esm) uses) supports it.
    const sdkPath =
      process.env.OPENUI_DSH_SDK_PATH ??
      "/home/celos/hyperpipe-dsh/deepseek-harness/packages/sdk/client/lib/index.js";
    const { createRequire } = await import("node:module");
    const require = createRequire(import.meta.url);
    const mod = require(sdkPath) as {
      DeepSeekHarness: new (options: Record<string, unknown>) => DeepSeekHarnessLike;
    };
    const workspace = harnessWorkspaceDir();
    const harness = new mod.DeepSeekHarness({
      profile: harnessProfile(),
      dshHome: harnessDshHome(),
      cwd: workspace,
      processCwd: workspace,
      initializeTimeoutMs: Number(
        process.env.OPENUI_DSH_INIT_TIMEOUT_MS ?? 120000,
      ),
      reasoningEffort: process.env.OPENUI_DSH_REASONING_EFFORT ?? "low",
      ...(process.env.OPENUI_DSH_MODEL
        ? { model: process.env.OPENUI_DSH_MODEL }
        : {}),
    });
    await harness.start();
    return harness;
  })();
  return harnessPromise;
}

// The workspace prompt is generated once per server process (the route's
// module-level systemPrompt), so remembering what was written is enough to
// skip redundant rewrites; a changed prompt is still written.
let writtenPrompt: string | undefined;

/**
 * Write the OpenUI workspace's AGENTS.md (the OpenLang hand-off) when its
 * content changed. Called before a turn so the harness session that starts
 * in this cwd picks up the current library prompt.
 *
 * The generated prompt carries the whole component schema as one ~122KB
 * JSON line, but dsh truncates workspace instructions at 65,536 bytes —
 * the model then works from a cut-off spec and its programs fail
 * validation. So the schema line is split out into openui-library.json
 * (same workspace, read on demand with pc_read_file) and AGENTS.md keeps
 * a short pointer to it; the result stays well under the budget.
 */
export async function ensureOpenUiWorkspace(openUiPrompt: string): Promise<void> {
  if (writtenPrompt === openUiPrompt) return;
  const dir = harnessWorkspaceDir();
  await mkdir(dir, { recursive: true });
  const lines = openUiPrompt.split("\n");
  const configIdx = lines.findIndex((l) => l.startsWith('{"chatLibrary":'));
  let agentsMd = openUiPrompt;
  if (configIdx >= 0) {
    const configLine = lines[configIdx];
    const specTarget = join(dir, "openui-library.json");
    await writeFile(specTarget, configLine, "utf8");
    console.log(
      `[harness] wrote ${specTarget} (${Buffer.byteLength(configLine, "utf8")} bytes)`,
    );
    // Inline a compact schema (core components only) so the model has
    // the shapes it needs without a 122KB file read eating the turn.
    // Falls back to the pointer-only line if the compact form is
    // still too big for the 65,536-byte instruction budget.
    let inlineLine: string | null = null;
    try {
      const cfg = JSON.parse(configLine) as {
        chatLibrary?: {
          root?: string;
          schema?: {
            $schema?: string;
            type?: string;
            properties?: Record<string, unknown>;
            required?: string[];
            additionalProperties?: boolean;
            $defs?: Record<string, unknown>;
          };
        };
        systemPromptOptions?: unknown;
      };
      const schema = cfg.chatLibrary?.schema;
      if (schema && schema.$defs && schema.properties) {
        const defs: Record<string, unknown> = {};
        const props: Record<string, unknown> = {};
        for (const name of Object.keys(schema.$defs)) {
          if (INLINE_SCHEMA_COMPONENTS.has(name)) defs[name] = schema.$defs[name];
        }
        for (const name of Object.keys(schema.properties)) {
          if (INLINE_SCHEMA_COMPONENTS.has(name)) props[name] = schema.properties[name];
        }
        const required = (schema.required ?? []).filter((n) =>
          INLINE_SCHEMA_COMPONENTS.has(n),
        );
        inlineLine = JSON.stringify({
          chatLibrary: {
            root: cfg.chatLibrary?.root ?? "Stack",
            schema: {
              $schema: schema.$schema,
              type: schema.type,
              properties: props,
              required,
              additionalProperties: schema.additionalProperties,
              $defs: defs,
            },
          },
          systemPromptOptions: cfg.systemPromptOptions,
          schemaNote:
            "Inline schema covers the core dashboard components above. For any other component, read openui-library.json in this workspace.",
        });
      }
    } catch {
      /* fall through to the pointer line */
    }
    const compactBudget = 60000;
    if (inlineLine && Buffer.byteLength(inlineLine, "utf8") <= compactBudget) {
      lines[configIdx] = inlineLine;
    } else {
      let root = "Stack";
      try {
        root = JSON.parse(configLine).chatLibrary?.root ?? root;
      } catch {
        /* keep the default root */
      }
      lines[configIdx] = JSON.stringify({
        chatLibrary: {
          root,
          schemaFile: "openui-library.json",
          note: "Read openui-library.json in this workspace before writing any program; it is the complete component schema.",
        },
      });
    }
    agentsMd = lines.join("\n");
  }
  const target = join(dir, "AGENTS.md");
  const existing = await readFile(target, "utf8").catch(() => "");
  if (existing !== agentsMd) {
    await writeFile(target, agentsMd, "utf8");
    console.log(
      `[harness] wrote ${target} (${Buffer.byteLength(agentsMd, "utf8")} bytes)`,
    );
  }
  writtenPrompt = openUiPrompt;
}

/** Extract the assistant text of one `assistant/message` session event. */
function assistantTextOf(event: unknown): string {
  const e = event as {
    type?: string;
    data?: { message?: { content?: { type?: string; text?: string }[] } };
  };
  if (e?.type !== "assistant/message") return "";
  return (e.data?.message?.content ?? [])
    .filter((b) => b?.type === "text" && typeof b.text === "string")
    .map((b) => b.text as string)
    .join("");
}

/**
 * Run one user turn on a harness Session, forwarding each completed
 * assistant message's text to `onAssistantText` as it is recorded. Falls
 * back to the run's finalResponse when no message event streamed (e.g. a
 * native command turn). Throws on transport/protocol failure — the caller
 * turns that into the UI-stream error frame. Note: the SDK has no token
 * deltas, so the text arrives per completed assistant message, not per
 * token; and aborting the HTTP request does not cancel the harness turn
 * server-side (v1 limitation).
 */
export async function runHarnessTurn(args: {
  sessionId: string;
  text: string;
  onAssistantText: (text: string) => void;
}): Promise<{ finalResponse: string; finishReason: string | null }> {
  const harness = await getHarness();
  let streamed = false;
  const result = await harness.session(args.sessionId).run(args.text, {
    onNotification: (notification) => {
      if (notification.method !== "session.event") return;
      const text = assistantTextOf(notification.params?.event);
      if (text) {
        streamed = true;
        args.onAssistantText(text);
      }
    },
  });
  if (!streamed && result.finalResponse) {
    args.onAssistantText(result.finalResponse);
  }
  return result;
}
