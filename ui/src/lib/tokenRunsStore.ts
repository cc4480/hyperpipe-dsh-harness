import { promises as fs } from "fs";
import path from "path";
import type { TokenRunRecord } from "./tokenRuns";

// Server-side persistence for Token Lab run history. Follows the same
// pattern as lib/store.ts: one JSON file under ui/.data/ (STUDIO_DATA_DIR
// override, since the standalone server changes its working directory),
// writes serialized through a queue, tmp-file + rename so a crash cannot
// leave a torn file. Capped at the most recent MAX_RUNS records.

const MAX_RUNS = 500;
const FILE = path.join(
  process.env.STUDIO_DATA_DIR ?? path.join(process.cwd(), ".data"),
  "token-runs.json",
);

let queue: Promise<unknown> = Promise.resolve();

async function read(): Promise<TokenRunRecord[]> {
  try {
    const parsed = JSON.parse(await fs.readFile(FILE, "utf8")) as unknown;
    return Array.isArray(parsed) ? (parsed as TokenRunRecord[]) : [];
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw err;
  }
}

async function write(runs: TokenRunRecord[]): Promise<void> {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  const tmp = `${FILE}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(runs));
  await fs.rename(tmp, FILE);
}

function withRuns<T>(fn: (runs: TokenRunRecord[]) => T | Promise<T>): Promise<T> {
  const run = queue.then(async () => {
    const runs = await read();
    const result = await fn(runs);
    await write(runs);
    return result;
  });
  queue = run.catch(() => undefined);
  return run;
}

export function listTokenRuns(): Promise<TokenRunRecord[]> {
  return withRuns((runs) => [...runs]);
}

export function appendTokenRun(record: TokenRunRecord): Promise<TokenRunRecord[]> {
  return withRuns((runs) => {
    runs.push(record);
    if (runs.length > MAX_RUNS) runs.splice(0, runs.length - MAX_RUNS);
    return [...runs];
  });
}

export function clearTokenRuns(): Promise<void> {
  return withRuns((runs) => {
    runs.length = 0;
  });
}
