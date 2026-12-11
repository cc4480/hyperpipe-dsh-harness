import { homedir } from "node:os";
import { isAuthorizedApiRequest, unauthorizedApiResponse } from "@/lib/app-remote-access";
import { withWorkspaces } from "@/lib/workspaceStore";
import { addWorkspace, defaultWorkspaceId, resolveFolder, WorkspaceError, workspaceViews } from "@/lib/workspaces";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// GET /api/workspaces -> the app's workspace registry (one workspace per
// folder), shaped like the cloned picker's WorkspaceSnapshot.
export async function GET(request: Request) {
  // AUDIT N2: paired app session (or loopback) required in-handler.
  if (!isAuthorizedApiRequest(request)) return unauthorizedApiResponse();
  const snapshot = await withWorkspaces((data) => ({
    ok: true as const,
    items: workspaceViews(data),
    defaultWorkspaceId: defaultWorkspaceId(data),
    archivedSessionIds: [] as string[],
    pinnedSessionIds: [] as string[],
    home: homedir(),
  }));
  return Response.json(snapshot);
}

// POST /api/workspaces { path, title? } -> { workspace, created }
// Adding a folder that already has a workspace returns that workspace.
export async function POST(request: Request) {
  if (!isAuthorizedApiRequest(request)) {
    return Response.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }
  const body = (await request.json().catch(() => ({}))) as { path?: unknown; title?: unknown };
  let realPath: string;
  try {
    realPath = await resolveFolder(body.path);
  } catch (err) {
    const message = err instanceof WorkspaceError ? err.message : `Could not open that folder: ${String(err)}`;
    return Response.json({ ok: false, error: message }, { status: 400 });
  }
  const result = await withWorkspaces((data) => {
    const { workspace, created } = addWorkspace(data, realPath, typeof body.title === "string" ? body.title : undefined);
    return { view: workspaceViews(data).find((w) => w.workspaceId === workspace.id), created };
  });
  return Response.json({ ok: true, workspace: result.view, created: result.created });
}
