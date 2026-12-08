import { harnessRpc } from "@/lib/harnessRpc";
import {
  applySessionModelPick,
  applySessionPermissionPick,
} from "@/lib/harness";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// POST /api/harness/rpc { method, args } -> { ok, value | error }
export async function POST(request: Request) {
  let body: { method?: string; args?: Record<string, unknown> };
  try {
    body = (await request.json()) as { method?: string; args?: Record<string, unknown> };
  } catch {
    return Response.json(
      { ok: false, error: { code: "bad-body", message: "invalid JSON body" } },
      { status: 400 },
    );
  }
  try {
    const { method, args } = body;
    if (!method || !/^[A-Za-z0-9_./-]+$/.test(method)) {
      return Response.json({ ok: false, error: { code: "bad-method", message: "Invalid method" } }, { status: 400 });
    }
    // Phase-2 convergence bindings (Agent AR). The app's chat sessions are
    // owned by the app's SDK child, whose protocol has no per-session
    // selectModel: model and permission picks bind through the child's
    // initialize route and session/resume (lib/harness.ts). Agent-preset
    // (mode) and Agent-Team toggles have NO binding in the SDK runtime —
    // the SDK server does no per-session preset composition and the
    // protocol has no team write — so they fail loudly here instead of
    // pretending to land. Everything else goes to the gateway.
    if (method === "session/selectModel") {
      const req = (args?.request ?? args ?? {}) as {
        sessionId: string;
        provider: string;
        model: string;
        reasoningEffort?: string;
      };
      return Response.json(await applySessionModelPick(req));
    }
    if (method === "permissionPresets/set") {
      const req = (args?.request ?? args ?? {}) as {
        sessionId: string;
        preset: string;
      };
      return Response.json(await applySessionPermissionPick(req));
    }
    if (method === "agentPresets/select") {
      return Response.json({
        ok: false,
        error: {
          code: "studio/mode-unsupported",
          message:
            "Agent presets (modes) cannot be selected per session on this app's harness runtime: the SDK server does no per-session preset composition (presets come from the profile's global layer), so the pick was not applied and the session's mode is unchanged.",
        },
      });
    }
    if (method === "agentTeams/setEnabled") {
      return Response.json({
        ok: false,
        error: {
          code: "studio/team-toggle-unsupported",
          message:
            "Agent Team enablement cannot be written from outside on this app's harness runtime: the SDK protocol has no session team write, so the toggle was not applied. Team state follows the session's own work.",
        },
      });
    }
    return Response.json(await harnessRpc(method, args ?? {}));
  } catch (err) {
    return Response.json(
      { ok: false, error: { code: "harness-unreachable", message: err instanceof Error ? err.message : String(err) } },
      { status: 502 },
    );
  }
}
