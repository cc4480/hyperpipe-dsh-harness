import { ensureStudioSession, studioSessionId } from "@/lib/harness";
import { withStore } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// GET /api/harness/studio-session?threadId=...[&workspaceId=...]
//   -> { sessionId, materialized } for the thread's first user message.
// Deriving the id is not enough: the session record must exist in the
// shared harness store or every panel bound to it fails session/not-found,
// so the route materializes it (see ensureStudioSession in @/lib/harness).
// workspaceId is the seat's staged workspace pick; it applies at creation
// time only \u2014 an existing session keeps its workspace.
export async function GET(request: Request) {
  const url = new URL(request.url);
  const threadId = url.searchParams.get("threadId") ?? "";
  const first = await withStore((data) => {
    const msgs = (data.messages[threadId] ?? []) as Array<{ role?: string; content?: unknown }>;
    return msgs.find((m) => m.role === "user");
  });
  if (!first) return Response.json({ error: "thread has no user message" }, { status: 404 });
  const sessionId = studioSessionId(first.content);
  let materialized = false;
  let workspace: string | undefined;
  try {
    ({ materialized, workspace } = await ensureStudioSession(
      sessionId,
      url.searchParams.get("workspaceId"),
    ));
  } catch {
    // The id is still the thread's correct session id; panels surface
    // their own errors if the gateway cannot resolve it.
    materialized = false;
  }
  return Response.json({
    sessionId,
    materialized,
    ...(workspace ? { workspace } : {}),
  });
}
