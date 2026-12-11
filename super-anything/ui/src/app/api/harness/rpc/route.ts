import { harnessRpc } from "@/lib/harnessRpc";
import { isAuthorizedApiRequest } from "@/lib/app-remote-access";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// POST /api/harness/rpc { method, args } -> { ok, value | error }
export async function POST(request: Request) {
  // AUDIT H1: this forwards any harness method server-side; require a paired
  // app session (or loopback) in-handler instead of trusting the proxy.
  if (!isAuthorizedApiRequest(request)) {
    return Response.json(
      { ok: false, error: { code: "unauthorized", message: "unauthorized" } },
      { status: 401, headers: { "cache-control": "no-store" } },
    );
  }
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
    return Response.json(await harnessRpc(method, args ?? {}));
  } catch (err) {
    return Response.json(
      { ok: false, error: { code: "harness-unreachable", message: err instanceof Error ? err.message : String(err) } },
      { status: 502 },
    );
  }
}
