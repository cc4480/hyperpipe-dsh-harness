import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { migrate } from "../migrations";
import { createRunStore, type RunStore } from "../runs";
import { openNodeSqlite, type SqlDatabase } from "../sql";
import { ulid } from "../ulid";

let db: SqlDatabase;
let store: RunStore;
beforeEach(() => {
  db = openNodeSqlite(":memory:");
  store = createRunStore(db);
});
afterEach(() => {
  db.close();
});

describe("run store", () => {
  it("start returns a sortable id and list returns newest first", () => {
    const a = store.start("a()");
    const b = store.start("b()");
    expect(a).toMatch(/^[0-9A-HJKMNP-TV-Z]{26}$/);
    expect(b > a).toBe(true);
    expect(store.list(10).map((r) => r.id)).toEqual([b, a]);
    expect(store.list(1).map((r) => r.id)).toEqual([b]);
    expect(store.list(10, b).map((r) => r.id)).toEqual([a]);
    expect(store.list(10)[0]).toMatchObject({ code: "b()", status: "running", logs: [] });
  });

  it("addCall then get returns calls ordered by seq", () => {
    const id = store.start("x");
    store.addCall({
      runId: id,
      seq: 2,
      path: "b.c",
      args: [{ n: 1 }],
      result: { ok: true },
      ms: 5,
    });
    store.addCall({ runId: id, seq: 1, path: "a.b", args: ["s"], error: "boom", ms: 3 });
    const run = store.get(id);
    expect(run?.calls.map((c) => c.seq)).toEqual([1, 2]);
    expect(run?.calls[0]).toMatchObject({
      runId: id,
      path: "a.b",
      args: ["s"],
      error: "boom",
      ms: 3,
    });
    expect(run?.calls[0]?.result).toBeUndefined();
    expect(run?.calls[1]).toMatchObject({ args: [{ n: 1 }], result: { ok: true } });
    expect(store.get("missing")).toBeUndefined();
  });

  it("finish sets status, value, endedAt", () => {
    const id = store.start("x");
    store.finish(id, {
      status: "type_error",
      endedAt: 1234,
      value: { v: [1, 2] },
      error: "bad",
      diagnostics: [{ line: 1, column: 2, message: "m" }],
      logs: ["l1", "l2"],
    });
    const run = store.get(id);
    expect(run).toMatchObject({
      status: "type_error",
      endedAt: 1234,
      value: { v: [1, 2] },
      error: "bad",
      diagnostics: [{ line: 1, column: 2, message: "m" }],
      logs: ["l1", "l2"],
    });
  });

  it("migrate is idempotent", () => {
    migrate(db);
    migrate(db);
    const rows = db.prepare("SELECT version FROM schema_version").all<{ version: number }>();
    expect(rows).toEqual([{ version: 1 }]);
  });
});

describe("ulid", () => {
  it("is 26 chars and time sortable", () => {
    expect(ulid(1000)).toHaveLength(26);
    expect(ulid(1000) < ulid(2000)).toBe(true);
  });
});
