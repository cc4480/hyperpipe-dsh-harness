import { randomUUID } from "crypto";
import { withWorkspaces } from "@/lib/workspaceStore";
import { defaultWorkspaceId, threadSessionId, workspaceById } from "@/lib/workspaces";
import { isAuthorizedApiRequest, unauthorizedApiResponse } from "@/lib/app-remote-access";

export const runtime = "nodejs";

// GET /api/threads -> { threads } newest first; each names its workspaceId and own sessionId
export async function GET(request: Request) {
  // AUDIT N2: paired app session (or loopback) required in-handler.
  if (!isAuthorizedApiRequest(request)) return unauthorizedApiResponse();
  const threads = await withWorkspaces((data) => {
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

// POST /api/threads { title, workspaceId? } -> new thread in that workspace
// (or the default one), with a harness session of its own.
export async function POST(request: Request) {
  if (!isAuthorizedApiRequest(request)) return unauthorizedApiResponse();
  const body = (await request.json().catch(() => ({}))) as { title?: string; workspaceId?: unknown };
  const thread = await withWorkspaces((data) => {
    const id = randomUUID();
    const picked = typeof body.workspaceId === "string" ? workspaceById(data, body.workspaceId) : undefined;
    const created = {
      id,
      title: body.title?.trim() || "New chat",
      createdAt: new Date().toISOString(),
      workspaceId: picked?.id ?? defaultWorkspaceId(data),
      sessionId: threadSessionId(id),
    };
    data.threads.push(created);
    data.messages[created.id] = [];
    return created;
  });
  return Response.json(thread);
}
