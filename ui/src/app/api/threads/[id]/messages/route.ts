import { withStore } from "@/lib/store";
import { isAuthorizedApiRequest, unauthorizedApiResponse } from "@/lib/app-remote-access";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ id: string }> };

// GET /api/threads/:id/messages -> { messages }
export async function GET(request: Request, { params }: Ctx) {
  // AUDIT N2: paired app session (or loopback) required in-handler.
  if (!isAuthorizedApiRequest(request)) return unauthorizedApiResponse();
  const { id } = await params;
  const messages = await withStore((data) => data.messages[id] ?? []);
  return Response.json({ messages });
}

// PUT /api/threads/:id/messages { messages } -> replaces the saved history
export async function PUT(request: Request, { params }: Ctx) {
  if (!isAuthorizedApiRequest(request)) return unauthorizedApiResponse();
  const { id } = await params;
  const body = (await request.json()) as { messages?: unknown[] };
  if (!Array.isArray(body.messages)) {
    return Response.json({ error: "messages must be an array" }, { status: 400 });
  }
  const messages = body.messages;
  const ok = await withStore((data) => {
    if (!data.threads.some((t) => t.id === id)) return false;
    data.messages[id] = messages;
    return true;
  });
  if (!ok) return Response.json({ error: "not found" }, { status: 404 });
  return Response.json({ ok: true });
}
