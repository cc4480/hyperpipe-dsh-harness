import { readFileSync } from "node:fs";
import os from "node:os";
import { isAuthorizedApiRequest, unauthorizedApiResponse } from "@/lib/app-remote-access";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DEFAULT_BASE = "http://127.0.0.1:3080/";
const LOG_CANDIDATES = [
  process.env.HARNESS_WEB_LOG,
  "/tmp/claude-1000/dsh-web.log",
  "/tmp/dsh-web.log",
].filter(Boolean) as string[];

/**
 * AUDIT N4: the per-launch `?token=` is a credential for the harness web
 * gateway. It is never returned to API callers: the URL is stripped of its
 * token (and fragment) before it leaves this route. First-time harness
 * sign-in stays on the owner's own desktop channel (the `dsh web` output);
 * a caller who already visited the tokened URL keeps the signed cookie.
 */
function stripToken(raw: string): string | null {
  try {
    const u = new URL(raw);
    u.searchParams.delete("token");
    u.hash = "";
    return u.href;
  } catch {
    return null;
  }
}

/**
 * A scraped log line is trusted only when it names an address of this
 * machine (loopback or one of its interfaces, e.g. the tailnet address).
 * The candidate logs can be world-writable, so a planted line must not
 * redirect the link to an attacker host; it can at worst supply a wrong
 * port on this machine (a DoS, not a phishing redirect).
 */
function isOwnHost(hostname: string): boolean {
  const bare = hostname.replace(/^\[|\]$/g, "");
  if (bare === "127.0.0.1" || bare === "::1" || bare === "localhost") return true;
  for (const entries of Object.values(os.networkInterfaces())) {
    for (const entry of entries ?? []) {
      if (entry.address === bare) return true;
    }
  }
  return false;
}

/** Resolve the harness web URL: env override, else the last `dsh web:` line in the log. Always token-free. */
function resolveHarnessUrl(): { url: string; tokened: boolean } {
  const env = process.env.HARNESS_URL;
  if (env) {
    const clean = stripToken(env);
    if (clean) return { url: clean, tokened: false };
  }
  for (const file of LOG_CANDIDATES) {
    try {
      const lines = readFileSync(file, "utf8").split("\n");
      for (let i = lines.length - 1; i >= 0; i--) {
        const m = lines[i].match(/dsh web:\s*(https?:\/\/\S+)/);
        if (!m) continue;
        const clean = stripToken(m[1]);
        if (!clean) continue;
        if (!isOwnHost(new URL(clean).hostname)) continue;
        return { url: clean, tokened: false };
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
  // AUDIT N2: paired app session (or loopback) required in-handler.
  if (!isAuthorizedApiRequest(req)) return unauthorizedApiResponse();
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
