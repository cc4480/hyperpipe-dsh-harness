import fs from "node:fs";
import path from "node:path";
import { ROOT, loadConfig, log, sh, exists, nowISO, npmDistIntegrity, diskOk } from "./lib.mjs";

// stage.mjs <version>: fetch the pristine upstream release into
// staging/<version>/tree and apply Carlos's code-mode line onto it.
const cfg = loadConfig();
const version = process.argv[2];
if (!version) { log("STAGE FAILED: no version argument"); process.exit(1); }
const stageDir = path.join(ROOT, "staging", version);
const tree = path.join(stageDir, "tree");
const mirror = path.join(ROOT, "cache", "upstream.git");
fs.mkdirSync(stageDir, { recursive: true });

// AUDIT H4/M5 preflights — run before ANY clone/fetch/install. Fail closed.
const dist = npmDistIntegrity(cfg.package, version);
if (!dist) {
  const msg = `npm dist integrity unavailable for ${cfg.package}@${version} (missing/malformed dist.integrity|shasum) — refusing to stage unverified code`;
  fs.writeFileSync(path.join(stageDir, "stage.json"), JSON.stringify({ version, state: "failed", failed_at_stage: "integrity", reason: msg, staged_at: nowISO() }, null, 2) + "\n");
  log(`STAGE ${version} FAILED at integrity: ${msg}`);
  process.exit(2);
}
const disk = diskOk(ROOT, cfg.minFreeGB ?? 2);
if (!disk.ok) {
  const msg = `insufficient disk: ${disk.freeGB} GB free at ${ROOT}, need >= ${disk.minGB} GB — refusing to stage`;
  fs.writeFileSync(path.join(stageDir, "stage.json"), JSON.stringify({ version, state: "failed", failed_at_stage: "disk-preflight", reason: msg, staged_at: nowISO(), ...disk }, null, 2) + "\n");
  log(`STAGE ${version} FAILED at disk-preflight: ${msg}`);
  process.exit(2);
}
log(`STAGE ${version}: integrity shasum=${dist.shasum} free=${disk.freeGB}GB`);

function fail(stage, reason, extra = {}) {
  fs.writeFileSync(path.join(stageDir, "stage.json"), JSON.stringify({ version, state: "failed", failed_at_stage: stage, reason, staged_at: nowISO(), ...extra }, null, 2) + "\n");
  log(`STAGE ${version} FAILED at ${stage}: ${reason}`);
  process.exit(2);
}

// 1. mirror of the pristine upstream repo
if (!exists(mirror)) {
  log(`STAGE ${version}: cloning mirror of ${cfg.pristineRepo}`);
  const r = sh("git", ["clone", "--mirror", cfg.pristineRepo, mirror], { timeout: 1800000 });
  if (r.code !== 0) fail("mirror-clone", r.out.trim().slice(-500));
} else {
  const r = sh("git", ["-C", mirror, "fetch", "--tags", "--prune", "origin"], { timeout: 900000 });
  // AUDIT H4: a failed fetch must fail closed — a stale mirror could
  // otherwise resolve a ref the registry never published.
  if (r.code !== 0) fail("mirror-fetch", r.out.trim().slice(-500));
}
const mg = (a) => sh("git", ["-C", mirror, ...a]);

// 2. resolve the pristine ref whose manifests read <version>
let ref = null, refKind = null;
const tags = mg(["tag", "-l"]).out.split("\n").map(s => s.trim()).filter(Boolean);
for (const t of tags) if (t === version || t === `v${version}`) { ref = t; refKind = "tag"; break; }
if (!ref) {
  const hits = mg(["log", "--all", "--format=%H", "-S", `"version": "${version}"`, "--", "apps/cli/package.json"], { timeout: 600000 }).out.trim().split("\n").filter(Boolean);
  for (const h of hits) {
    const cli = mg(["show", `${h}:apps/cli/package.json`]);
    try { if (JSON.parse(cli.out).version === version) { ref = h; refKind = "commit"; break; } } catch {}
  }
}
if (!ref) fail("resolve-ref", `no tag or commit in ${cfg.pristineRepo} carries version ${version}`);
const pristineCommit = mg(["rev-parse", ref]).out.trim();
log(`STAGE ${version}: pristine ref ${ref} (${refKind}) commit ${pristineCommit}`);

// AUDIT H4: trust anchor for the resolved ref. Annotated tags must pass
// `git verify-tag`; anything else (lightweight dsh-v* tags, bare commits)
// must match a pinned known-good commit in config.pins.commits exactly.
// Unpinned refs fail closed — append pins only after hand-proving a release.
{
  const objType = mg(["cat-file", "-t", ref]).out.trim();
  const pinned = new Set(cfg.pins?.commits ?? []);
  if (objType === "tag") {
    const v = sh("git", ["-C", mirror, "verify-tag", ref], { timeout: 60000 });
    if (v.code !== 0) fail("verify-tag", `annotated tag ${ref} failed git verify-tag: ${v.out.trim().slice(-400)}`);
    log(`STAGE ${version}: tag ${ref} signature verified`);
  } else if (!pinned.has(pristineCommit)) {
    fail("pin-allowlist", `ref ${ref} (${pristineCommit}) is not in config.pins.commits — unpinned pristine refs are refused; add the commit to config.pins.commits only after hand-proving ${version}`);
  } else {
    log(`STAGE ${version}: pristine commit ${pristineCommit.slice(0, 12)} matches config pin`);
  }
}

// 3. materialize the pristine tree
if (exists(tree)) sh("rm", ["-rf", tree]);
let r = sh("git", ["clone", "--no-hardlinks", mirror, tree], { timeout: 900000 });
if (r.code !== 0) fail("clone", r.out.trim().slice(-500));
r = sh("git", ["-C", tree, "checkout", "-q", pristineCommit]);
if (r.code !== 0) fail("checkout", r.out.trim().slice(-500));
const rootV = JSON.parse(fs.readFileSync(path.join(tree, "package.json"), "utf8")).version;
const cliV = JSON.parse(fs.readFileSync(path.join(tree, "apps/cli/package.json"), "utf8")).version;
if (rootV !== version || cliV !== version) fail("version-verify", `staged pristine manifests read root=${rootV} cli=${cliV}, expected ${version}`);

// 4. apply Carlos's code-mode line
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, "line", "manifest.json"), "utf8"));
const patches = [];
for (const name of ["line.patch", "wiring.patch"]) {
  const p = path.join(ROOT, "line", name);
  if (!exists(p) || fs.statSync(p).size === 0) { patches.push({ name, result: "skipped-empty" }); continue; }
  let a = sh("git", ["-C", tree, "apply", "--whitespace=nowarn", p]);
  let how = "git apply";
  if (a.code !== 0) { a = sh("git", ["-C", tree, "apply", "--3way", "--whitespace=nowarn", p]); how = "git apply --3way"; }
  patches.push({ name, result: a.code === 0 ? `applied (${how})` : "FAILED", detail: a.code === 0 ? "" : a.out.trim().slice(-600) });
  log(`STAGE ${version}: ${name} -> ${patches[patches.length - 1].result}`);
}
const lineFailed = patches.some(p => p.result === "FAILED");
if (!lineFailed) {
  sh("git", ["-C", tree, "add", "-A"]);
  const c = sh("git", ["-C", tree, "-c", "user.email=updater@localhost", "-c", "user.name=harness-updater", "commit", "-qm", `harness-updater: carlos code-mode line on ${version} (line base ${manifest.base_version})`]);
  if (c.code !== 0) fail("commit", c.out.trim().slice(-400));
}
const stage = { version, state: lineFailed ? "line-apply-failed" : "staged", pristine_ref: ref, pristine_commit: pristineCommit, integrity: dist, line_base_version: manifest.base_version, patches, staged_at: nowISO(), tree };
fs.writeFileSync(path.join(stageDir, "stage.json"), JSON.stringify(stage, null, 2) + "\n");
log(`STAGE ${version}: ${stage.state} (pristine ${pristineCommit.slice(0, 8)}, line base ${manifest.base_version})`);
console.log(JSON.stringify(stage, null, 2));
process.exit(lineFailed ? 2 : 0);
