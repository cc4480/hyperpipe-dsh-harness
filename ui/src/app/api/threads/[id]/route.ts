import { withStore } from "@/lib/store";
import { withWorkspaces } from "@/lib/workspaceStore";
import { workspaceById } from "@/lib/workspaces";
import { isAuthorizedApiRequest, unauthorizedApiResponse } from "@/lib/app-remote-access";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ id: string }> };

// PATCH /api/threads/:id { title?, workspaceId? } -> updated thread.
// workspaceId moves the thread (and its harness session) to another folder;
// null leaves it without a workspace.
export async function PATCH(request: Request, { params }: Ctx) {
  // AUDIT N2: paired app session (or loopback) required in-handler.
  if (!isAuthorizedApiRequest(request)) return unauthorizedApiResponse();
  const { id } = await params;
  const body = (await request.json().catch(() => ({}))) as { title?: string; workspaceId?: unknown };
  const result = await withWorkspaces((data) => {
    const found = data.threads.find((t) => t.id === id);
    if (!found) return { status: 404 as const };
    if (body.title?.trim()) found.title = body.title.trim();
    let movedTo: string | undefined;
    if (body.workspaceId === null) {
      found.workspaceId = null;
    } else if (typeof body.workspaceId === "string") {
      const ws = workspaceById(data, body.workspaceId);
      if (!ws) return { status: 400 as const, error: "workspace not found" };
      if (found.workspaceId !== ws.id) movedTo = ws.path;
      found.workspaceId = ws.id;
    }
    return { status: 200 as const, thread: { ...found }, movedTo };
  });
  if (result.status === 404) return Response.json({ error: "not found" }, { status: 404 });
  if (result.status === 400) return Response.json({ error: result.error }, { status: 400 });
  const { thread, movedTo } = result;
  if (movedTo && thread.sessionId) {
    // Best effort: the session follows its thread to the new folder.
    const sessionId = thread.sessionId;
    void import("@/lib/harness")
      .then((m) => m.setStudioSessionWorkingDirectory(sessionId, movedTo))
      .catch((err) => console.warn("[threads] session folder move failed:", err));
  }
  return Response.json(thread);
}

// DELETE /api/threads/:id -> removes the thread and its messages
export async function DELETE(request: Request, { params }: Ctx) {
  if (!isAuthorizedApiRequest(request)) return unauthorizedApiResponse();
  const { id } = await params;
  await withStore((data) => {
    data.threads = data.threads.filter((t) => t.id !== id);
    delete data.messages[id];
  });
  return new Response(null, { status: 204 });
}
