import { readFileSync } from "node:fs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DEFAULT_BASE = "http://127.0.0.1:3080/";
const LOG_CANDIDATES = [
  process.env.HARNESS_WEB_LOG,
  "/tmp/claude-1000/dsh-web.log",
  "/tmp/dsh-web.log",
].filter(Boolean) as string[];

/** Resolve the (tokened) harness web URL: env override, else the last `dsh web:` line in the log. */
function resolveHarnessUrl(): { url: string; tokened: boolean } {
  const env = process.env.HARNESS_URL;
  if (env) return { url: env, tokened: /[?&]token=/.test(env) };
  for (const file of LOG_CANDIDATES) {
    try {
      const lines = readFileSync(file, "utf8").split("\n");
      for (let i = lines.length - 1; i >= 0; i--) {
        const m = lines[i].match(/dsh web:\s*(https?:\/\/\S+)/);
        if (m) return { url: m[1], tokened: /[?&]token=/.test(m[1]) };
      }
    } catch {
      /* try next */
    }
  }
  return { url: DEFAULT_BASE, tokened: false };
}

/**
 * The harness UI sends frame-ancestors none and is a state-driven SPA with no URL router,
 * so every menu action opens the harness root (the signed cookie keeps the user signed in);
 * `path` is only a human hint of where the item lives in the harness UI.
 */
const ACTIONS: Record<string, string> = {
  "new-session": "New Session",
  plugins: "Plugins",
  automation: "Automation tasks",
  "plugins-browse": "More > Browse other plugins",
  "plugins-create": "More > Create your plugin",
  "sessions-search": "Workspaces > Search sessions",
  "workspace-view": "Workspaces > View options",
  "workspace-add": "Workspaces > Add workspace",
  settings: "Account > Settings",
  feedback: "Account > Feedback",
  "sign-in": "Account > Sign in",
  "add-api-key": "Get started > Add API Key",
};

export async function GET(req: Request) {
  const { url, tokened } = resolveHarnessUrl();
  const action = new URL(req.url).searchParams.get("action");
  const links = Object.fromEntries(
    Object.entries(ACTIONS).map(([id, path]) => [id, { path, url }]),
  );
  return Response.json({
    url,
    tokened,
    links,
    ...(action ? { target: links[action] ?? { path: "Home", url } } : {}),
  });
}
