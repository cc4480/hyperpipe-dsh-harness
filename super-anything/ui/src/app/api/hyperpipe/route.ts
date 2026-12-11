import { getHyperPipeStatus } from "@/lib/hyperpipe";
import { isAuthorizedApiRequest, unauthorizedApiResponse } from "@/lib/app-remote-access";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "cache-control": "no-store" };

/** Live HyperPipe layer status; nothing is cached between requests. */
export async function GET(request: Request) {
  // AUDIT N2: paired app session (or loopback) required in-handler.
  if (!isAuthorizedApiRequest(request)) return unauthorizedApiResponse();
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
