import fs from "node:fs";
import path from "node:path";
import { ROOT, loadConfig, log, sh, exists, nowISO, stamp, pkgVersion, cmpVer, readStatus, writeStatus, pruneBackups, diskOk, npmDistIntegrity, fetchVerifiedTarball, missingUnits, unitActive } from "./lib.mjs";

// apply.mjs <version>: swap a PROVEN stage into the live tree (+ standalone
// npm bump when that surface is behind), restart the units, verify the app
// receipts, and roll back automatically if the receipts fail.
const cfg = loadConfig();
const version = process.argv[2];
if (!version) { log("APPLY FAILED: no version argument"); process.exit(1); }
const stageDir = path.join(ROOT, "staging", version);
const tree = path.join(stageDir, "tree");
const ts = stamp();
const result = { version, at: nowISO(), steps: [] };
const note = (s) => { result.steps.push(s); log(`APPLY ${version}: ${s}`); };

const liveSdk = pkgVersion(path.join(cfg.sdkTree, "package.json"));
const liveStandalone = pkgVersion(path.join(cfg.standaloneDir, "node_modules/@deepseek-ai/dsh/package.json"));
const sdkBehind = liveSdk ? cmpVer(version, liveSdk) > 0 : false;
const standaloneBehind = liveStandalone ? cmpVer(version, liveStandalone) > 0 : false;
note(`live sdk=${liveSdk} (behind=${sdkBehind}) standalone=${liveStandalone} (behind=${standaloneBehind})`);
if (!sdkBehind && !standaloneBehind) { note("nothing behind — no-op"); console.log(JSON.stringify(result, null, 2)); process.exit(0); }

// AUDIT M5: disk preflight — fail early, before any swap/install, if the
// apply cannot be staged/backed up safely (< minFreeGB free).
{
  const d = diskOk(ROOT, cfg.minFreeGB ?? 2);
  result.disk_preflight = d;
  if (!d.ok) { note(`REFUSING: disk preflight failed — ${d.freeGB} GB free at ${ROOT}, need >= ${d.minGB} GB`); log(`APPLY ${version}: disk preflight FAILED (${d.freeGB} GB free, need >= ${d.minGB} GB)`); process.exit(2); }
}

// P5/N5: unit preflight — every configured unit must be a REAL systemd user
// unit before any swap. The old config named anything-app/-harness-web/
// -superagent, which do not exist: restarts silently failed and the live
// app (anything-ui) was never restarted, so receipts passed against stale
// in-memory code. Fail closed here instead. null entries are skipped
// surfaces (see config.deployment).
{
  const missing = missingUnits(cfg.units);
  if (missing.length) {
    note(`REFUSING: configured units do not exist: ${missing.join(", ")} — fix config.units (real units: anything-ui, hyperpipe-dsh-web)`);
    result.verdict = "refused";
    fs.mkdirSync(stageDir, { recursive: true });
    fs.writeFileSync(path.join(stageDir, "apply.json"), JSON.stringify(result, null, 2) + "\n");
    writeStatus({ state: "apply-refused", last_error: `missing units: ${missing.join(", ")}` });
    process.exit(2);
  }
  note(`unit preflight ok: ${Object.values(cfg.units).filter(Boolean).join(", ")} (null surfaces skipped)`);
}

// --- pin-check coordination (AUDIT M5) --------------------------------------
// deploy/remote-access/bin/anything-app-pin-check freezes .dsh-standalone/
// node_modules read-only (`chmod -R a-w`) and records a baseline in
// ~/.dsh-anything-pin.json. The standalone npm surface bump below writes
// into that same tree, so it MUST thaw (chmod u+w) before each install and
// re-freeze after. The freeze helper itself lives in deploy/ (fix3 owns the
// deploy bins — do not duplicate its logic here); we only toggle writability
// and let pin-check's next run re-baseline via its --init/baseline flow.
// TODO(fix3): expose a shared thaw/freeze function from the pin-check tool
// so the updater can call it directly instead of mirroring chmod semantics.
function thawStandalone() {
  const r = sh("chmod", ["-R", "u+w", path.join(cfg.standaloneDir, "node_modules")], { timeout: 300000 });
  note(`pin-check coordination: thawed standalone node_modules (chmod -R u+w rc=${r.code})`);
}
function refreezeStandalone() {
  const r = sh("chmod", ["-R", "a-w", path.join(cfg.standaloneDir, "node_modules")], { timeout: 300000 });
  note(`pin-check coordination: re-froze standalone node_modules (chmod -R a-w rc=${r.code})`);
}
// Install @deepseek-ai/dsh@<ver> into the standalone dir (AUDIT H4/M5).
// - Bump (pin given): install the LOCAL tarball whose bytes were already
//   verified against the registry dist.integrity/shasum (fetchVerifiedTarball).
//   The live lock pins the OLD version, so installing from it could never
//   bump (P5: the :159 binding check always rolled back). After the install,
//   restore registry semantics in package.json/package-lock truthfully: the
//   installed bytes ARE the verified release tarball.
// - Rollback (no pin): install the lock-pinned OLD tarball (pristine record
//   of what was installed; already in the npm cache — no re-resolution).
async function installStandalone(ver, pin = null) {
  const lockPath = path.join(cfg.standaloneDir, "package-lock.json");
  const lock = JSON.parse(fs.readFileSync(lockPath, "utf8"));
  const entry = lock.packages?.["node_modules/@deepseek-ai/dsh"];
  const integrity = pin?.integrity ?? entry?.integrity;
  const tarball = pin?.file ?? entry?.resolved;
  if (!integrity || !tarball) throw new Error(`no integrity/resolved for @deepseek-ai/dsh@${ver} in standalone package-lock.json — refusing unverified install`);
  thawStandalone();
  try {
    const r = sh("npm", ["install", tarball, "--ignore-scripts", "--no-fund"], { cwd: cfg.standaloneDir, timeout: 900000 });
    if (r.code === 0 && pin) {
      const pkgPath = path.join(cfg.standaloneDir, "package.json");
      const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
      pkg.dependencies["@deepseek-ai/dsh"] = `^${ver}`;
      fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + "\n");
      const l2 = JSON.parse(fs.readFileSync(lockPath, "utf8"));
      if (l2.packages?.[""]?.dependencies) l2.packages[""].dependencies["@deepseek-ai/dsh"] = `^${ver}`;
      const e2 = l2.packages?.["node_modules/@deepseek-ai/dsh"];
      if (e2) { e2.version = ver; e2.resolved = pin.tarball; e2.integrity = pin.integrity; }
      fs.writeFileSync(lockPath, JSON.stringify(l2, null, 2) + "\n");
    }
    return { code: r.code, tarball, out: r.out };
  } finally { refreezeStandalone(); }
}

let sdkBackup = null, standaloneBackup = null, swapped = false, standaloneBumped = false;

async function receipts() {
  const out = {};
  for (let i = 0; i < 40; i++) {
    try { const r = await fetch(cfg.appUrl + "/"); out.app_http = r.status; if (r.status === 200) break; } catch (e) { out.app_http = String(e.cause?.code ?? e.message); }
    await new Promise(r => setTimeout(r, 3000));
  }
  try {
    const r = await fetch(cfg.appUrl + "/api/tools"); const body = await r.text();
    out.tools_http = r.status;
    out.tools_ok = r.status === 200 && body.length > 100 && !body.includes("Cannot find package") && body.includes("tool");
    out.tools_sample = body.slice(0, 200);
  } catch (e) { out.tools_ok = false; out.tools_error = String(e.message); }
  try {
    const r = await fetch(cfg.appUrl + "/api/selfcheck"); const body = await r.text();
    out.selfcheck_http = r.status; out.selfcheck_sample = body.replace(/\s+/g, " ").slice(0, 400);
    // AUDIT M5: parse the verdict — rollback must gate on selfcheck too,
    // not just app_http/tools_ok. Route returns { ok, checks: [{status}] };
    // ok requires zero `fail` checks (warn-only checks do not roll back).
    try {
      const sc = JSON.parse(body);
      const statuses = Array.isArray(sc.checks) ? sc.checks.map(c => c.status) : [];
      out.selfcheck_ok = sc.ok === true && !statuses.includes("fail");
      out.selfcheck_fails = (Array.isArray(sc.checks) ? sc.checks : []).filter(c => c.status === "fail").map(c => c.id);
    } catch { out.selfcheck_ok = false; out.selfcheck_error = "unparseable /api/selfcheck body"; }
  } catch (e) { out.selfcheck_ok = false; out.selfcheck_error = String(e.message); }
  try {
    const cat = JSON.parse(fs.readFileSync(cfg.catalogPath, "utf8"));
    let total = 0; for (const s of Object.values(cat.servers ?? {})) total += (s.tools ?? []).length;
    out.catalog_total = total;
    // AUDIT M5: an unreadable catalog is a failed receipt, never a pass.
    out.catalog_ok = total > 0;
  } catch (e) { out.catalog_total = null; out.catalog_error = String(e.message); }
  return out;
}
// P5/N5: a failed restart is a failed apply — the live app would keep the
// old SDK in memory while the tree on disk changed. Gate on rc AND on the
// unit actually being active afterwards; null surfaces are skipped.
function restart(units) {
  for (const u of units.filter(Boolean)) {
    const r = sh("systemctl", ["--user", "restart", u], { timeout: 120000 });
    note(`restart ${u} rc=${r.code}`);
    if (r.code !== 0) return { ok: false, unit: u, reason: `restart rc=${r.code}: ${r.out.trim().slice(-200)}` };
    if (!unitActive(u)) return { ok: false, unit: u, reason: "unit not active after restart" };
  }
  return { ok: true };
}
async function rollback(reason) {
  note(`ROLLBACK: ${reason}`);
  sh("systemctl", ["--user", "stop", cfg.units.app], { timeout: 60000 });
  if (swapped && sdkBackup) {
    const failedDir = path.join(stageDir, `failed-${ts}`);
    sh("mv", [cfg.sdkTree, failedDir]);
    sh("mv", [sdkBackup, cfg.sdkTree]);
    note(`sdk tree restored from ${sdkBackup}; failed tree kept at ${failedDir}`);
  }
  if (standaloneBumped && standaloneBackup) {
    fs.copyFileSync(path.join(standaloneBackup, "package.json"), path.join(cfg.standaloneDir, "package.json"));
    if (exists(path.join(standaloneBackup, "package-lock.json"))) fs.copyFileSync(path.join(standaloneBackup, "package-lock.json"), path.join(cfg.standaloneDir, "package-lock.json"));
    // AUDIT M5: rollback must not re-download from the registry mid-rollback.
    // installStandalone installs the integrity-pinned tarball already in the
    // local npm cache (package-lock resolved+integrity), thawing/re-freezing
    // around the write (pin-check coordination, above).
    const r = await installStandalone(liveStandalone).catch(e => ({ code: 1, out: String(e.message) }));
    note(`standalone restored to ${liveStandalone} rc=${r.code}`);
  }
  restart([cfg.units.app, cfg.units.harnessWeb, cfg.units.superagent]);
  result.receipts_after_rollback = await receipts();
  result.verdict = "rolled-back";
  fs.writeFileSync(path.join(stageDir, "apply.json"), JSON.stringify(result, null, 2) + "\n");
  writeStatus({ state: "rolled-back", last_apply: result });
  log(`APPLY ${version}: ROLLED BACK — ${reason}`);
  process.exit(2);
}

// gate: a proven stage is required for the SDK surface
if (sdkBehind) {
  const prove = JSON.parse(fs.readFileSync(path.join(stageDir, "prove.json"), "utf8"));
  if (prove.verdict !== "PASS") { note(`refusing: prove verdict is ${prove.verdict}`); process.exit(2); }
  sdkBackup = path.join(ROOT, "backups", `${ts}-sdk-${liveSdk}`);
  let r = sh("mv", [cfg.sdkTree, sdkBackup]);
  if (r.code !== 0) { note(`backup mv failed: ${r.out}`); process.exit(2); }
  r = sh("mv", [tree, cfg.sdkTree]);
  if (r.code !== 0) { sh("mv", [sdkBackup, cfg.sdkTree]); note(`swap mv failed, live tree restored: ${r.out}`); process.exit(2); }
  swapped = true;
  note(`sdk tree swapped: backup=${sdkBackup}`);
  // P5/N5: version binding for the SDK surface, mirroring the standalone
  // check below — the tree now at cfg.sdkTree must actually be <version>.
  const nowSdk = pkgVersion(path.join(cfg.sdkTree, "package.json"));
  if (nowSdk !== version) { await rollback(`sdk tree version binding failed: installed=${nowSdk} expected=${version}`); }
}
if (standaloneBehind) {
  standaloneBackup = path.join(ROOT, "backups", `${ts}-standalone-${liveStandalone}`);
  fs.mkdirSync(standaloneBackup, { recursive: true });
  fs.copyFileSync(path.join(cfg.standaloneDir, "package.json"), path.join(standaloneBackup, "package.json"));
  if (exists(path.join(cfg.standaloneDir, "package-lock.json"))) fs.copyFileSync(path.join(cfg.standaloneDir, "package-lock.json"), path.join(standaloneBackup, "package-lock.json"));
  // AUDIT H4: verify the tarball receipts before installing (fail closed),
  // then install from the lockfile-pinned cached tarball — never a fresh
  // registry re-resolution, never `--no-audit`. installStandalone thaws/
  // re-freezes around the write (pin-check coordination, above).
  const dist = npmDistIntegrity(cfg.package, version);
  if (!dist) { await rollback(`refusing standalone bump: npm dist integrity unavailable for ${cfg.package}@${version}`); }
  // P5: fetch the exact release tarball from the verified metadata and
  // verify its bytes BEFORE installing (fail closed). The live lock pins
  // the OLD tarball; installing it could never bump the surface.
  const tarballFile = path.join(ROOT, "cache", `dsh-${version}.tgz`);
  const vt = await fetchVerifiedTarball(dist, tarballFile);
  if (!vt.ok) { await rollback(`refusing standalone bump: tarball verification failed for ${cfg.package}@${version}: ${vt.reason}`); }
  note(`standalone tarball verified: ${vt.bytes} bytes, sha512+shasum match dist metadata`);
  const r = await installStandalone(version, { file: tarballFile, tarball: dist.tarball, integrity: dist.integrity });
  const nowV = pkgVersion(path.join(cfg.standaloneDir, "node_modules/@deepseek-ai/dsh/package.json"));
  if (r.code !== 0 || nowV !== version) { await rollback(`standalone bump failed rc=${r.code} installed=${nowV}: ${r.out.trim().slice(-400)}`); }
  standaloneBumped = true;
  note(`standalone bumped to ${nowV}`);
}
const units = [cfg.units.app]; if (standaloneBumped) units.push(cfg.units.harnessWeb, cfg.units.superagent);
const rr = restart(units);
if (!rr.ok) { await rollback(`restart failed for ${rr.unit}: ${rr.reason}`); }
result.receipts = await receipts();
note(`receipts: app=${result.receipts.app_http} tools_ok=${result.receipts.tools_ok} selfcheck_ok=${result.receipts.selfcheck_ok} catalog_ok=${result.receipts.catalog_ok} catalog=${result.receipts.catalog_total}`);
// AUDIT M5: ALL receipts gate the apply — app 200, tools, selfcheck, and
// catalog must all pass; any failure rolls back (previously only
// app_http/tools_ok gated, so selfcheck/catalog failures shipped broken).
if (result.receipts.app_http !== 200 || !result.receipts.tools_ok || !result.receipts.selfcheck_ok || !result.receipts.catalog_ok) await rollback(`post-apply receipts failed: ${JSON.stringify(result.receipts).slice(0, 400)}`);

result.verdict = "applied";
fs.writeFileSync(path.join(stageDir, "apply.json"), JSON.stringify(result, null, 2) + "\n");
writeStatus({ state: "applied", applied_version: version, applied_at: nowISO(), last_apply: result });
log(`APPLY ${version}: APPLIED (sdk backup=${sdkBackup ?? "n/a"}, standalone backup=${standaloneBackup ?? "n/a"})`);

// AUDIT M5: backup retention — keep the newest 3 backups of each kind, prune
// older ones so repeated applies cannot fill the disk unboundedly.
try {
  const pruned = pruneBackups(3);
  if (pruned.length) note(`backup retention: pruned ${pruned.length} old backup(s): ${pruned.join(", ")}`);
} catch (e) { note(`backup retention prune failed (non-fatal): ${String(e.message)}`); }

// refresh the line artifact against the new pristine base so the next
// release starts from a current patch set
if (swapped) {
  const stage = JSON.parse(fs.readFileSync(path.join(stageDir, "stage.json"), "utf8"));
  const pristineDir = path.join(ROOT, "cache", `pristine-${version}`);
  if (!exists(pristineDir)) {
    sh("git", ["clone", "--no-hardlinks", path.join(ROOT, "cache", "upstream.git"), pristineDir], { timeout: 900000 });
    sh("git", ["-C", pristineDir, "checkout", "-q", stage.pristine_commit]);
  }
  const lb = sh(process.execPath, [path.join(ROOT, "line-build.mjs"), "--pristine", pristineDir, "--line", cfg.sdkTree, "--base-version", version], { timeout: 600000 });
  note(`line artifact refreshed for base ${version} rc=${lb.code}`);
}
console.log(JSON.stringify(result, null, 2));
