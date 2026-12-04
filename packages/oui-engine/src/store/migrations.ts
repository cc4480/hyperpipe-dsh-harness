import type { SqlDatabase } from "./sql";

const MIGRATIONS: string[] = [
  `CREATE TABLE runs (
     id TEXT PRIMARY KEY,
     started_at INTEGER NOT NULL,
     ended_at INTEGER,
     code TEXT NOT NULL,
     status TEXT NOT NULL,
     value_json TEXT,
     error TEXT,
     diagnostics_json TEXT,
     logs_json TEXT
   );
   CREATE TABLE run_calls (
     run_id TEXT NOT NULL,
     seq INTEGER NOT NULL,
     path TEXT NOT NULL,
     args_json TEXT,
     result_json TEXT,
     error TEXT,
     ms INTEGER NOT NULL,
     PRIMARY KEY (run_id, seq)
   );`,
];

/** Applies pending migrations in order. Safe to call repeatedly. */
export function migrate(db: SqlDatabase): void {
  db.exec("CREATE TABLE IF NOT EXISTS schema_version (version INTEGER NOT NULL)");
  const row = db
    .prepare("SELECT MAX(version) AS v FROM schema_version")
    .get<{ v: number | null }>();
  const current = row?.v ?? 0;
  for (let v = current; v < MIGRATIONS.length; v++) {
    db.exec("BEGIN");
    try {
      db.exec(MIGRATIONS[v]!);
      db.prepare("INSERT INTO schema_version (version) VALUES (?)").run(v + 1);
      db.exec("COMMIT");
    } catch (e) {
      db.exec("ROLLBACK");
      throw e;
    }
  }
}
