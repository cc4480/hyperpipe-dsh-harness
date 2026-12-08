import { harnessGatewayFetch } from "@/lib/harnessRpc";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Host-route proxy (Agent AR, Phase 4). The cloned ui-deliverables
 * package fetches document-relative authenticated routes
 * (api/changes.summary, api/changes.diff, api/changes.open,
 * api/present.open, api/present.host) that the harness web gateway
 * serves for the sessions it hosts. This route forwards the request to
 * the gateway with the app's gateway credentials and passes the answer
 * through untouched — the gateway's own response (including its
 * missing/error answers for sessions it does not serve) is the truth
 * the clone renders.
 */
const GATEWAY_PATH = "/api/changes.summary";

async function forward(req: Request, method: "GET" | "POST"): Promise<Response> {
  const url = new URL(req.url);
  const body = method === "POST" ? await req.text() : undefined;
  try {
    const res = await harnessGatewayFetch(`${GATEWAY_PATH}${url.search}`, {
      method,
      ...(body ? { body } : {}),
    });
    return new Response(await res.arrayBuffer(), {
      status: res.status,
      headers: {
        "content-type": res.headers.get("content-type") ?? "application/json",
        "cache-control": "no-store",
      },
    });
  } catch (err) {
    return Response.json(
      {
        error: {
          code: "studio/gateway-unreachable",
          message: err instanceof Error ? err.message : String(err),
        },
      },
      { status: 502 },
    );
  }
}

export async function GET(req: Request): Promise<Response> {
  return forward(req, "GET");
}

export async function POST(req: Request): Promise<Response> {
  return forward(req, "POST");
}
