import { isAuthorizedApiRequest } from "@/lib/app-remote-access";
import { withWorkspaces } from "@/lib/workspaceStore";
import { removeWorkspace, renameWorkspace, reorderWorkspace, workspaceById, workspaceViews } from "@/lib/workspaces";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

const unauthorized = () => Response.json({ ok: false, error: "unauthorized" }, { status: 401 });

// PATCH /api/workspaces/:id { title?, insertBefore?: id | null } -> { workspace }
export async function PATCH(request: Request, { params }: Ctx) {
  if (!isAuthorizedApiRequest(request)) return unauthorized();
  const { id } = await params;
  const body = (await request.json().catch(() => ({}))) as { title?: unknown; insertBefore?: unknown };
  const view = await withWorkspaces((data) => {
    if (!workspaceById(data, id)) return null;
    if (typeof body.title === "string") renameWorkspace(data, id, body.title);
    if (body.insertBefore === null || typeof body.insertBefore === "string") {
      reorderWorkspace(data, id, body.insertBefore as string | null);
    }
    return workspaceViews(data).find((w) => w.workspaceId === id) ?? null;
  });
  if (!view) return Response.json({ ok: false, error: "workspace not found" }, { status: 404 });
  return Response.json({ ok: true, workspace: view });
}

// DELETE /api/workspaces/:id -> removes the workspace (its threads stay, without a workspace)
export async function DELETE(request: Request, { params }: Ctx) {
  if (!isAuthorizedApiRequest(request)) return unauthorized();
  const { id } = await params;
  const removed = await withWorkspaces((data) => removeWorkspace(data, id));
  if (!removed) return Response.json({ ok: false, error: "workspace not found" }, { status: 404 });
  return Response.json({ ok: true });
}
