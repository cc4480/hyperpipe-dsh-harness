import { readFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/harness/workspaces — the harness Workspace registry snapshot for
 * the Workspaces host binding (Agent AR, Phase 3).
 *
 * The gateway serves Workspace state only over its `workspace/follow`
 * stream, which the app's request/response transport cannot open (the same
 * stream-carrier limitation as Trajectory's tool-result watch). The
 * registry's durable store is this JSON file under DSH_HOME, written by the
 * harness itself; this route reads it verbatim and reshapes it into the
 * client WorkspaceSnapshot the cloned ui-workspace browser consumes. All
 * mutations go through the real `workspace/*` gateway remote (via
 * /api/harness/rpc) — this route never writes.
 */
function dshHome(): string {
  return process.env.DSH_HOME ?? join(homedir(), ".dsh");
}

type RegistryEntry = {
  path?: unknown;
  title?: unknown;
  sessionIds?: unknown;
  createdAt?: unknown;
  updatedAt?: unknown;
};

export async function GET() {
  try {
    const raw = await readFile(
      join(dshHome(), "storages", "workspace.json"),
      "utf8",
    );
    const data = JSON.parse(raw) as {
      global?: {
        workspaceIds?: unknown;
        archivedSessionIds?: unknown;
        pinnedSessionIds?: unknown;
      };
      tables?: { workspaces?: Record<string, RegistryEntry> };
    };
    const global = data.global ?? {};
    const table = data.tables?.workspaces ?? {};
    const order = Array.isArray(global.workspaceIds)
      ? (global.workspaceIds as string[])
      : Object.keys(table);
    const items = order
      .filter((id) => typeof id === "string" && table[id])
      .map((id) => {
        const entry = table[id];
        return {
          workspaceId: id,
          path: typeof entry.path === "string" ? entry.path : "",
          title: typeof entry.title === "string" ? entry.title : "",
          sessionIds: Array.isArray(entry.sessionIds)
            ? (entry.sessionIds as string[])
            : [],
          createdAt: typeof entry.createdAt === "string" ? entry.createdAt : "",
          updatedAt: typeof entry.updatedAt === "string" ? entry.updatedAt : "",
        };
      });
    return Response.json({
      ok: true,
      items,
      archivedSessionIds: Array.isArray(global.archivedSessionIds)
        ? global.archivedSessionIds
        : [],
      pinnedSessionIds: Array.isArray(global.pinnedSessionIds)
        ? global.pinnedSessionIds
        : [],
      home: homedir(),
    });
  } catch (err) {
    return Response.json(
      {
        ok: false,
        error: {
          code: "studio/workspace-registry-unreadable",
          message: err instanceof Error ? err.message : String(err),
        },
      },
      { status: 500 },
    );
  }
}
