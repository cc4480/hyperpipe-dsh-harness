import { withStore } from "@/lib/store";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ id: string }> };

// PATCH /api/threads/:id { title } -> updated thread
export async function PATCH(request: Request, { params }: Ctx) {
  const { id } = await params;
  const body = (await request.json().catch(() => ({}))) as { title?: string };
  const thread = await withStore((data) => {
    const found = data.threads.find((t) => t.id === id);
    if (!found) return null;
    if (body.title?.trim()) found.title = body.title.trim();
    return found;
  });
  if (!thread) return Response.json({ error: "not found" }, { status: 404 });
  return Response.json(thread);
}

// DELETE /api/threads/:id -> removes the thread and its messages
export async function DELETE(_request: Request, { params }: Ctx) {
  const { id } = await params;
  await withStore((data) => {
    data.threads = data.threads.filter((t) => t.id !== id);
    delete data.messages[id];
  });
  return new Response(null, { status: 204 });
}
