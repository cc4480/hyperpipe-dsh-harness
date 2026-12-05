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
import { createHash } from "node:crypto";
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

/** Stable harness Session id for one Studio thread (hash of its first user message). */
export function studioSessionId(firstUserText: string): string {
  return (
    "studio-" +
    createHash("sha256").update(firstUserText).digest("hex").slice(0, 32)
  );
}

let harnessPromise: Promise<DeepSeekHarnessLike> | undefined;

async function getHarness(): Promise<DeepSeekHarnessLike> {
  harnessPromise ??= (async () => {
    // Absolute-path file URL on purpose: the SDK client is loaded at
    // runtime from the harness checkout, never bundled and never linked
    // into this app's node_modules (see the header note).
    const sdkPath =
      process.env.STUDIO_DSH_SDK_PATH ??
      "/home/celos/hyperpipe-dsh/deepseek-harness/packages/sdk/client/lib/index.js";
    const mod = (await import(
      /* webpackIgnore: true */ pathToFileURL(sdkPath).href
    )) as {
      DeepSeekHarness: new (options: Record<string, unknown>) => DeepSeekHarnessLike;
    };
    const workspace = harnessWorkspaceDir();
    const harness = new mod.DeepSeekHarness({
      profile: harnessProfile(),
      dshHome: harnessDshHome(),
      cwd: workspace,
      processCwd: workspace,
      initializeTimeoutMs: Number(process.env.STUDIO_DSH_INIT_TIMEOUT_MS ?? 120000),
      ...(process.env.STUDIO_DSH_MODEL
        ? { model: process.env.STUDIO_DSH_MODEL }
        : {}),
    });
    await harness.start();
    return harness;
  })();
  return harnessPromise;
}

let workspacePromise: Promise<void> | undefined;

/**
 * Write the Studio workspace's AGENTS.md (the OpenLang hand-off) when its
 * content changed. Called before a turn so the harness session that starts
 * in this cwd picks up the current library prompt.
 */
export async function ensureStudioWorkspace(openUiPrompt: string): Promise<void> {
  workspacePromise ??= (async () => {
    const dir = harnessWorkspaceDir();
    await mkdir(dir, { recursive: true });
    const target = join(dir, "AGENTS.md");
    const existing = await readFile(target, "utf8").catch(() => "");
    if (existing !== openUiPrompt) {
      await writeFile(target, openUiPrompt, "utf8");
    }
  })();
  return workspacePromise;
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
 * turns that into the SSE error frame.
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
