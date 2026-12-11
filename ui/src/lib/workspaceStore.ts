// Server helper: run a store operation with the workspace registry seeded and
// every thread holding its own session id (see lib/workspaces.ts).
import { homedir } from "node:os";
import { join } from "node:path";
import { withStore, type StoreData } from "./store";
import { assignSessionIds, seedWorkspaces } from "./workspaces";

/** The harness registry the app's workspaces were first seeded from (DSH_HOME, as the Studio harness uses). */
function harnessRegistryFile(): string {
  return join(process.env.DSH_HOME ?? join(homedir(), ".dsh"), "storages", "workspace.json");
}

export function withWorkspaces<T>(fn: (data: StoreData) => T | Promise<T>): Promise<T> {
  return withStore(async (data) => {
    await seedWorkspaces(data, harnessRegistryFile());
    assignSessionIds(data);
    return fn(data);
  });
}
