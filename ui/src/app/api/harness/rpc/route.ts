import { harnessRpc } from "@/lib/harnessRpc";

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
    return Response.json(await harnessRpc(method, args ?? {}));
  } catch (err) {
    return Response.json(
      { ok: false, error: { code: "harness-unreachable", message: err instanceof Error ? err.message : String(err) } },
      { status: 502 },
    );
  }
}
