import { randomUUID } from "crypto";
import { withStore } from "@/lib/store";

export const runtime = "nodejs";

// GET /api/threads -> { threads } newest first
export async function GET() {
  const threads = await withStore((data) => {
    // Drop abandoned empty threads (e.g. from failed first sends); keep fresh ones.
    const cutoff = Date.now() - 60_000;
    data.threads = data.threads.filter(
      (t) => (data.messages[t.id]?.length ?? 0) > 0 || Date.parse(t.createdAt) > cutoff,
    );
    for (const id of Object.keys(data.messages)) {
      if (!data.threads.some((t) => t.id === id)) delete data.messages[id];
    }
    return [...data.threads].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  });
  return Response.json({ threads });
}

// POST /api/threads { title } -> new thread
export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as { title?: string };
  const thread = await withStore((data) => {
    const created = {
      id: randomUUID(),
      title: body.title?.trim() || "New chat",
      createdAt: new Date().toISOString(),
    };
    data.threads.push(created);
    data.messages[created.id] = [];
    return created;
  });
  return Response.json(thread);
}
