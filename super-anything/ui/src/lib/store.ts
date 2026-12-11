import { promises as fs } from "fs";
import path from "path";

// Server-side persistence for threads, their messages, and artifacts.
// One JSON file under ui/.data/ (git-ignored). Writes are serialized through a
// queue so concurrent requests cannot interleave and corrupt the file.

export type StoredThread = {
  id: string;
  title: string;
  createdAt: string;
  /** The workspace (folder) this thread works in; null/absent = none chosen (threads from before workspaces). */
  workspaceId?: string | null;
  /** This thread's own harness session (see lib/workspaces.ts assignSessionIds). */
  sessionId?: string;
};
/** One workspace = one folder on this machine (unique by real path). */
export type StoredWorkspace = {
  id: string;
  path: string;
  title: string;
  createdAt: string;
  updatedAt: string;
};
export type StoredArtifact = {
  id: string;
  title: string;
  type: string;
  threadId: string;
  updatedAt: string;
  content: unknown;
};
export type StoreData = {
  threads: StoredThread[];
  messages: Record<string, unknown[]>;
  artifacts: StoredArtifact[];
  /** Absent until first seeded from the harness registry (lib/workspaces.ts). */
  workspaces?: StoredWorkspace[];
};

// STUDIO_DATA_DIR overrides the folder. The standalone server changes its working
// directory, so its launcher sets this to an absolute path.
const FILE = path.join(process.env.STUDIO_DATA_DIR ?? path.join(process.cwd(), ".data"), "store.json");

let queue: Promise<unknown> = Promise.resolve();

function empty(): StoreData {
  return { threads: [], messages: {}, artifacts: [] };
}

async function read(): Promise<StoreData> {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8")) as StoreData;
  } catch (err) {
    // A missing file means nothing is stored yet. Any other error (including a
    // corrupt file) must surface, so the file is never silently overwritten.
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return empty();
    throw err;
  }
}

async function write(data: StoreData): Promise<void> {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  const tmp = `${FILE}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(data));
  await fs.rename(tmp, FILE);
}

/** Run `fn` against the stored data, one call at a time, then save the result. */
export function withStore<T>(fn: (data: StoreData) => T | Promise<T>): Promise<T> {
  const run = queue.then(async () => {
    const data = await read();
    const result = await fn(data);
    await write(data);
    return result;
  });
  queue = run.catch(() => undefined);
  return run;
}
