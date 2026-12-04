import type { Diagnostic } from "../codemode/diagnostic";
import { migrate } from "./migrations";
import type { SqlDatabase } from "./sql";
import { ulid } from "./ulid";

export type RunStatus = "running" | "ok" | "type_error" | "error" | "timeout" | "limit";

export interface CallRecord {
  runId: string;
  seq: number;
  path: string;
  args: unknown;
  result?: unknown;
  error?: string;
  ms: number;
}

export interface RunRecord {
  id: string;
  startedAt: number;
  endedAt?: number;
  code: string;
  status: RunStatus;
  value?: unknown;
  error?: string;
  diagnostics?: Diagnostic[];
  logs: string[];
}

export interface RunStore {
  start(code: string): string;
  addCall(call: CallRecord): void;
  finish(id: string, outcome: Omit<RunRecord, "id" | "startedAt" | "code">): void;
  get(id: string): (RunRecord & { calls: CallRecord[] }) | undefined;
  /** Newest first. `before` is an exclusive id cursor: only runs whose id sorts below it are returned; pass the last id of the previous page. */
  list(limit: number, before?: string): RunRecord[];
}

interface RunRow {
  id: string;
  started_at: number;
  ended_at: number | null;
  code: string;
  status: RunStatus;
  value_json: string | null;
  error: string | null;
  diagnostics_json: string | null;
  logs_json: string | null;
}

interface CallRow {
  run_id: string;
  seq: number;
  path: string;
  args_json: string | null;
  result_json: string | null;
  error: string | null;
  ms: number;
}

const toJson = (v: unknown): string | null => (v === undefined ? null : JSON.stringify(v));
const fromJson = (s: string | null): unknown => (s === null ? undefined : JSON.parse(s));

function toRun(r: RunRow): RunRecord {
  const run: RunRecord = {
    id: r.id,
    startedAt: r.started_at,
    code: r.code,
    status: r.status,
    logs: (fromJson(r.logs_json) as string[] | undefined) ?? [],
  };
  if (r.ended_at !== null) run.endedAt = r.ended_at;
  if (r.value_json !== null) run.value = fromJson(r.value_json);
  if (r.error !== null) run.error = r.error;
  if (r.diagnostics_json !== null) run.diagnostics = fromJson(r.diagnostics_json) as Diagnostic[];
  return run;
}

function toCall(r: CallRow): CallRecord {
  const call: CallRecord = {
    runId: r.run_id,
    seq: r.seq,
    path: r.path,
    args: fromJson(r.args_json),
    ms: r.ms,
  };
  if (r.result_json !== null) call.result = fromJson(r.result_json);
  if (r.error !== null) call.error = r.error;
  return call;
}

export function createRunStore(db: SqlDatabase): RunStore {
  migrate(db);
  return {
    start(code) {
      const id = ulid();
      db.prepare(
        "INSERT INTO runs (id, started_at, code, status, logs_json) VALUES (?, ?, ?, ?, ?)",
      ).run(id, Date.now(), code, "running", "[]");
      return id;
    },
    addCall(c) {
      db.prepare(
        "INSERT INTO run_calls (run_id, seq, path, args_json, result_json, error, ms) VALUES (?, ?, ?, ?, ?, ?, ?)",
      ).run(c.runId, c.seq, c.path, toJson(c.args), toJson(c.result), c.error ?? null, c.ms);
    },
    finish(id, o) {
      db.prepare(
        "UPDATE runs SET status = ?, ended_at = ?, value_json = ?, error = ?, diagnostics_json = ?, logs_json = ? WHERE id = ?",
      ).run(
        o.status,
        o.endedAt ?? Date.now(),
        toJson(o.value),
        o.error ?? null,
        toJson(o.diagnostics),
        JSON.stringify(o.logs),
        id,
      );
    },
    get(id) {
      const row = db.prepare("SELECT * FROM runs WHERE id = ?").get<RunRow>(id);
      if (!row) return undefined;
      const calls = db
        .prepare("SELECT * FROM run_calls WHERE run_id = ? ORDER BY seq ASC")
        .all<CallRow>(id)
        .map(toCall);
      return { ...toRun(row), calls };
    },
    list(limit, before) {
      const rows =
        before === undefined
          ? db.prepare("SELECT * FROM runs ORDER BY id DESC LIMIT ?").all<RunRow>(limit)
          : db
              .prepare("SELECT * FROM runs WHERE id < ? ORDER BY id DESC LIMIT ?")
              .all<RunRow>(before, limit);
      return rows.map(toRun);
    },
  };
}
