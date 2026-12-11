import { ensureStudioSession } from "@/lib/harness";
import { withWorkspaces } from "@/lib/workspaceStore";
import { workspaceForThread } from "@/lib/workspaces";
import { isAuthorizedApiRequest, unauthorizedApiResponse } from "@/lib/app-remote-access";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// GET /api/harness/studio-session?threadId=...
//   -> { sessionId, materialized, workspace } for that thread.
// Every thread has its own session (lib/workspaces.ts assignSessionIds),
// created in the thread's workspace folder. The record must exist in the
// shared harness store or every panel bound to it fails session/not-found,
// so the route materializes it (see ensureStudioSession in @/lib/harness).
export async function GET(request: Request) {
  // AUDIT N2: paired app session (or loopback) required in-handler.
  if (!isAuthorizedApiRequest(request)) return unauthorizedApiResponse();
  const url = new URL(request.url);
  const threadId = url.searchParams.get("threadId") ?? "";
  const found = await withWorkspaces((data) => {
    const thread = data.threads.find((t) => t.id === threadId);
    const msgs = (data.messages[threadId] ?? []) as Array<{ role?: string }>;
    if (!thread || !msgs.some((m) => m.role === "user")) return null;
    return { sessionId: thread.sessionId as string, folder: workspaceForThread(data, thread)?.path };
  });
  if (!found) return Response.json({ error: "thread has no user message" }, { status: 404 });
  const { sessionId } = found;
  let materialized = false;
  let workspace: string | undefined;
  try {
    ({ materialized, workspace } = await ensureStudioSession(sessionId, found.folder));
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
