import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

/**
 * Per-session runtime bindings for harness-owned chat sessions (Phase-2
 * convergence, Agent AR).
 *
 * The SDK runtime that serves chat turns chooses a session's model from
 * its CLIENT's initialize route — there is no per-session selectModel in
 * the SDK protocol — and it re-stamps the session's recorded selection
 * from that route on every create/resume. So a seat pick for a thread is
 * recorded here, keyed by the thread's harness session id, and the chat
 * lane runs that session's turns on a child initialized with exactly
 * this route. Permission presets bind the same way, through
 * session/resume's permissionMode. The table is the app's own record of
 * the user's picks; the session's modelSelection projection in the
 * harness store is the runtime's confirmation that a pick was applied.
 *
 * Stored next to the app's other server-side state (the
 * app-remote-access store's directory convention).
 */
export interface SessionRoute {
  provider: string;
  model: string;
  reasoningEffort?: string;
}

interface SessionBindings {
  routes: Record<string, SessionRoute>;
  permissions: Record<string, string>;
}

function dataDir(): string {
  return process.env.STUDIO_DATA_DIR ?? path.join(process.cwd(), ".data");
}

function storeFile(): string {
  return path.join(dataDir(), "session-routes.json");
}

function load(): SessionBindings {
  try {
    const raw = readFileSync(storeFile(), "utf8");
    const parsed = JSON.parse(raw) as Partial<SessionBindings>;
    return {
      routes:
        parsed.routes && typeof parsed.routes === "object"
          ? parsed.routes
          : {},
      permissions:
        parsed.permissions && typeof parsed.permissions === "object"
          ? parsed.permissions
          : {},
    };
  } catch {
    return { routes: {}, permissions: {} };
  }
}

function save(bindings: SessionBindings): void {
  const dir = dataDir();
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  writeFileSync(storeFile(), JSON.stringify(bindings, null, 2), {
    mode: 0o600,
  });
}

export function getSessionRoute(sessionId: string): SessionRoute | undefined {
  const route = load().routes[sessionId];
  if (!route || typeof route.provider !== "string" || typeof route.model !== "string") {
    return undefined;
  }
  return route;
}

export function setSessionRoute(sessionId: string, route: SessionRoute): void {
  const bindings = load();
  bindings.routes[sessionId] = route;
  save(bindings);
}

export function getSessionPermission(sessionId: string): string | undefined {
  const preset = load().permissions[sessionId];
  return typeof preset === "string" && preset ? preset : undefined;
}

export function setSessionPermission(sessionId: string, preset: string): void {
  const bindings = load();
  bindings.permissions[sessionId] = preset;
  save(bindings);
}
