import { readdir, stat } from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";
import { isAuthorizedApiRequest } from "@/lib/app-remote-access";
import { resolveFolder, WorkspaceError } from "@/lib/workspaces";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_ENTRIES = 1000;

// GET /api/fs/dirs?path=<folder>[&hidden=1] -> the sub-folders of one folder,
// for the "Add workspace" folder browser. Folders only, never file contents.
export async function GET(request: Request) {
  if (!isAuthorizedApiRequest(request)) {
    return Response.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }
  const url = new URL(request.url);
  const showHidden = url.searchParams.get("hidden") === "1";
  let folder: string;
  try {
    folder = await resolveFolder(url.searchParams.get("path") || homedir());
  } catch (err) {
    const message = err instanceof WorkspaceError ? err.message : String(err);
    return Response.json({ ok: false, error: message }, { status: 400 });
  }
  let entries;
  try {
    entries = await readdir(folder, { withFileTypes: true });
  } catch (err) {
    const denied = (err as NodeJS.ErrnoException).code === "EACCES";
    return Response.json(
      { ok: false, error: denied ? `Permission denied: ${folder}` : `Could not list ${folder}` },
      { status: denied ? 403 : 500 },
    );
  }
  const dirs: { name: string; path: string }[] = [];
  for (const entry of entries) {
    if (!showHidden && entry.name.startsWith(".")) continue;
    const full = path.join(folder, entry.name);
    let isDir = entry.isDirectory();
    if (!isDir && entry.isSymbolicLink()) {
      isDir = await stat(full).then((s) => s.isDirectory(), () => false);
    }
    if (isDir) dirs.push({ name: entry.name, path: full });
  }
  dirs.sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: "base" }));
  const parent = path.dirname(folder);
  return Response.json({
    ok: true,
    path: folder,
    parent: parent === folder ? null : parent,
    home: homedir(),
    dirs: dirs.slice(0, MAX_ENTRIES),
    truncated: dirs.length > MAX_ENTRIES,
  });
}
