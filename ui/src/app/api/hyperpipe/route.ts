import { getHyperPipeStatus } from "@/lib/hyperpipe";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "cache-control": "no-store" };

/** Live HyperPipe layer status; nothing is cached between requests. */
export async function GET() {
  try {
    const status = await getHyperPipeStatus();
    return Response.json(status, { headers: NO_STORE });
  } catch {
    return Response.json(
      { ok: false, error: "hyperpipe-status-failed" },
      { status: 500, headers: NO_STORE },
    );
  }
}
