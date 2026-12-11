import { withStore, type StoredArtifact } from "@/lib/store";
import { isAuthorizedApiRequest, unauthorizedApiResponse } from "@/lib/app-remote-access";

export const runtime = "nodejs";

// Artifacts are summaries without `content`, which is fetched by id.
function summary({ content: _content, ...rest }: StoredArtifact) {
  return rest;
}

// GET /api/artifacts?name=&type=&order=asc|desc -> { artifacts }
export async function GET(request: Request) {
  // AUDIT N2: paired app session (or loopback) required in-handler.
  if (!isAuthorizedApiRequest(request)) return unauthorizedApiResponse();
  const url = new URL(request.url);
  const name = url.searchParams.get("name")?.toLowerCase() ?? "";
  const types = url.searchParams.getAll("type");
  const order = url.searchParams.get("order") === "asc" ? "asc" : "desc";

  const artifacts = await withStore((data) =>
    data.artifacts
      .filter((a) => (name ? a.title.toLowerCase().includes(name) : true))
      .filter((a) => (types.length ? types.includes(a.type) : true))
      .sort((a, b) =>
        order === "asc" ? a.updatedAt.localeCompare(b.updatedAt) : b.updatedAt.localeCompare(a.updatedAt),
      )
      .map(summary),
  );
  return Response.json({ artifacts });
}
