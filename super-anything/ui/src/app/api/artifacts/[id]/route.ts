import { withStore, type StoredArtifact } from "@/lib/store";
import { isAuthorizedApiRequest, unauthorizedApiResponse } from "@/lib/app-remote-access";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ id: string }> };

// GET /api/artifacts/:id -> full artifact (with content)
export async function GET(request: Request, { params }: Ctx) {
  // AUDIT N2: paired app session (or loopback) required in-handler.
  if (!isAuthorizedApiRequest(request)) return unauthorizedApiResponse();
  const { id } = await params;
  const artifact = await withStore((data) => data.artifacts.find((a) => a.id === id) ?? null);
  if (!artifact) return Response.json({ error: "not found" }, { status: 404 });
  return Response.json(artifact);
}

// PATCH /api/artifacts/:id { title?, content? } -> updated summary
export async function PATCH(request: Request, { params }: Ctx) {
  if (!isAuthorizedApiRequest(request)) return unauthorizedApiResponse();
  const { id } = await params;
  const patch = (await request.json().catch(() => ({}))) as { title?: string; content?: unknown };
  const updated = await withStore((data) => {
    const found = data.artifacts.find((a) => a.id === id);
    if (!found) return null;
    if (patch.title?.trim()) found.title = patch.title.trim();
    if (patch.content !== undefined) found.content = patch.content;
    found.updatedAt = new Date().toISOString();
    const { content: _content, ...summary }: StoredArtifact = found;
    return summary;
  });
  if (!updated) return Response.json({ error: "not found" }, { status: 404 });
  return Response.json(updated);
}

// DELETE /api/artifacts/:id
export async function DELETE(request: Request, { params }: Ctx) {
  if (!isAuthorizedApiRequest(request)) return unauthorizedApiResponse();
  const { id } = await params;
  await withStore((data) => {
    data.artifacts = data.artifacts.filter((a) => a.id !== id);
  });
  return new Response(null, { status: 204 });
}
