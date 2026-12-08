import { studioSessionId } from "@/lib/harness";
import { withStore } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// GET /api/harness/studio-session?threadId=... -> { sessionId } for the thread's first user message
export async function GET(request: Request) {
  const threadId = new URL(request.url).searchParams.get("threadId") ?? "";
  const first = await withStore((data) => {
    const msgs = (data.messages[threadId] ?? []) as Array<{ role?: string; content?: unknown }>;
    return msgs.find((m) => m.role === "user");
  });
  if (!first) return Response.json({ error: "thread has no user message" }, { status: 404 });
  return Response.json({ sessionId: studioSessionId(first.content) });
}
