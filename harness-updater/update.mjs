import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { ROOT, log, readStatus, writeStatus, exists } from "./lib.mjs";

// update.mjs: check -> stage -> prove (THE GATE) -> apply, with a run lock.
// HARNESS_UPDATER_DRY_RUN=1 stops after a PASS prove and applies nothing.
const lockPath = path.join(ROOT, "logs", "update.lock");
if (exists(lockPath)) {
  try {
    const { pid, at } = JSON.parse(fs.readFileSync(lockPath, "utf8"));
    let alive = false; try { process.kill(pid, 0); alive = true; } catch {}
    if (alive && Date.now() - new Date(at).getTime() < 6 * 3600 * 1000) { log(`UPDATE skipped: run lock held by pid ${pid} since ${at}`); process.exit(3); }
  } catch {}
}
fs.writeFileSync(lockPath, JSON.stringify({ pid: process.pid, at: new Date().toISOString() }) + "\n");
const unlock = () => { try { fs.rmSync(lockPath); } catch {} };
process.on("exit", unlock);

const run = (script, args = []) => {
  log(`UPDATE: running ${script} ${args.join(" ")}`);
  const r = spawnSync(process.execPath, [path.join(ROOT, script), ...args], { stdio: "inherit", timeout: 3600000 });
  return r.status ?? 1;
};

let rc = run("check.mjs");
if (rc !== 0) { log("UPDATE aborted: check failed"); process.exit(1); }
const status = readStatus();
if (!status.update_available) { log(`UPDATE: no update — live surfaces are at latest (${status.latest_available})`); process.exit(0); }
const version = status.latest_available;
log(`UPDATE: ${version} available (sdk behind=${status.surfaces.sdk_tree.behind}, standalone behind=${status.surfaces.standalone.behind})`);

if (status.surfaces.sdk_tree.behind) {
  rc = run("stage.mjs", [version]);
  if (rc !== 0) { writeStatus({ state: "held", held_reason: `stage failed rc=${rc}`, staged_version: version }); log(`UPDATE held: staging ${version} failed (see stage.json)`); process.exit(2); }
  rc = run("prove.mjs", [version]);
  if (rc !== 0) { log(`UPDATE held: prove gate refused ${version} (see prove.json)`); process.exit(2); }
}
if (process.env.HARNESS_UPDATER_DRY_RUN === "1") {
  writeStatus({ state: "proven-dry-run", staged_version: version });
  log(`UPDATE dry-run: ${version} staged + proven; NOT applied (HARNESS_UPDATER_DRY_RUN=1)`);
  process.exit(0);
}
rc = run("apply.mjs", [version]);
log(rc === 0 ? `UPDATE complete: ${version} applied` : `UPDATE: apply exited rc=${rc} (see apply.json / status)`);
process.exit(rc);
