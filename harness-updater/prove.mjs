import fs from "node:fs";
import path from "node:path";
import { ROOT, loadConfig, log, sh, exists, nowISO, writeStatus, diskOk } from "./lib.mjs";

// prove.mjs <version>: THE GATE. Five checks on the staged tree; any failure
// => verdict HOLD and the live tree is never touched.
const cfg = loadConfig();
const version = process.argv[2];
if (!version) { log("PROVE FAILED: no version argument"); process.exit(1); }
const stageDir = path.join(ROOT, "staging", version);
const tree = path.join(stageDir, "tree");
const stage = JSON.parse(fs.readFileSync(path.join(stageDir, "stage.json"), "utf8"));
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, "line", "manifest.json"), "utf8"));
const gates = {}, reasons = [], warnings = [];
const tail = (s, n = 25) => s.trim().split("\n").slice(-n).join("\n");

// gate 0 (AUDIT M5): disk preflight — staging a full build needs room;
// fail early (before any install/build exec) if < minFreeGB is free.
{
  const d = diskOk(ROOT, cfg.minFreeGB ?? 2);
  gates.disk = { ...d, pass: d.ok };
  if (!d.ok) reasons.push(`disk preflight: ${d.freeGB} GB free at ${ROOT}, need >= ${d.minGB} GB`);
}

// gate 1: the line itself must have applied during staging
gates.line_applied = stage.state === "staged";
if (!gates.line_applied) reasons.push(`staging state is '${stage.state}' (line did not fully apply): ${JSON.stringify(stage.patches)}`);

// gate 2: version receipts
const rootV = exists(path.join(tree, "package.json")) ? JSON.parse(fs.readFileSync(path.join(tree, "package.json"), "utf8")).version : null;
const cliV = exists(path.join(tree, "apps/cli/package.json")) ? JSON.parse(fs.readFileSync(path.join(tree, "apps/cli/package.json"), "utf8")).version : null;
gates.versions = { root: rootV, cli: cliV, pass: rootV === version && cliV === version };
if (!gates.versions.pass) reasons.push(`version receipts read root=${rootV} cli=${cliV}, expected ${version}`);

// gate 3: code-mode markers present
const missing = cfg.markers.filter(m => !exists(path.join(tree, m)));
gates.markers = { checked: cfg.markers, missing, pass: missing.length === 0 };
if (missing.length) reasons.push(`code-mode markers missing: ${missing.join(", ")}`);

// gate 4 (AUDIT H4): diff audit vs the pristine release == the line's
// footprint (line/manifest.json). Runs BEFORE any pnpm install/build exec:
// auditing/verifying staged files is inert code inspection, whereas
// install/build execute staged lifecycle scripts — never execute staged
// code that has not first been proven to be exactly the expected diff.
if (gates.line_applied && stage.pristine_commit) {
  const changed = sh("git", ["-C", tree, "diff", "--name-only", `${stage.pristine_commit}..HEAD`]).out.trim().split("\n").filter(Boolean);
  const expected = new Set(manifest.files);
  const extras = changed.filter(f => !expected.has(f));
  const missingFiles = manifest.files.filter(f => !changed.includes(f));
  gates.diff_audit = { changed: changed.length, extras, missing: missingFiles, pass: extras.length === 0 };
  if (extras.length) reasons.push(`diff audit: files changed beyond the code-mode line footprint: ${extras.join(", ")}`);
  if (missingFiles.length) warnings.push(`line files with no diff on the new base (upstream may have absorbed them): ${missingFiles.join(", ")}`);
} else gates.diff_audit = { pass: false, detail: "line not applied or pristine commit unknown" };

// gate 5: install + build. Only reachable with line_applied + versions +
// markers + diff_audit all passing. --frozen-lockfile (AUDIT H4): the line
// patch carries pnpm-lock.yaml (see manifest), so the lockfile must be
// reproduced exactly — never re-resolve against the registry at prove time.
// Waits out other trees' builds first.
if (gates.line_applied && gates.versions.pass && gates.markers.pass && gates.diff_audit.pass && gates.disk.pass) {
  for (let i = 0; i < 20; i++) {
    const busy = sh("pgrep", ["-af", "scripts/build.ts|pnpm (run )?build"]).out.split("\n").filter(l => l && !l.includes("harness-updater") && !l.includes("pgrep"));
    if (!busy.length) break;
    log(`PROVE ${version}: another build is running (${busy[0].slice(0, 80)}...), waiting 30s`);
    sh("sleep", ["30"]);
  }
  const inst = sh("corepack", ["pnpm", "install", "--frozen-lockfile"], { cwd: tree, timeout: 1500000 });
  fs.writeFileSync(path.join(stageDir, "install.log"), inst.out);
  if (inst.code !== 0) {
    gates.build = { pass: false, step: "pnpm install", detail: tail(inst.out), log: "install.log" };
    reasons.push(`pnpm install failed (full log: staging/${version}/install.log):\n${tail(inst.out)}`);
  } else {
    const b = sh("corepack", ["pnpm", "run", "build"], { cwd: tree, timeout: 2400000 });
    fs.writeFileSync(path.join(stageDir, "build.log"), b.out);
    gates.build = { pass: b.code === 0, step: "pnpm install + pnpm run build", scope: "install + the repo's own full build (tsx scripts/build.ts) - the same command the manual alpha.4 rebase proved green (BUILD_EXIT 0); a scoped tsc-only build was tried first and failed on codegen-dependent test types the full build produces", detail: b.code === 0 ? "exit 0" : tail(b.out), log: "build.log" };
    if (b.code !== 0) reasons.push(`pnpm build failed (full log: staging/${version}/build.log):\n${tail(b.out)}`);
  }
} else gates.build = { pass: false, step: "skipped", detail: "earlier gate failed" };

// gate 6: fresh-process SDK client smoke (the way ui/src/lib/harness.ts loads it)
const clientLib = path.join(tree, "packages/sdk/client/lib/index.js");
if (gates.build.pass && exists(clientLib)) {
  const smokeFile = path.join(stageDir, "smoke.mjs");
  fs.writeFileSync(smokeFile, `
import fs from "node:fs"; import path from "node:path";
const libDir = ${JSON.stringify(path.join(tree, "packages/sdk/client/lib"))};
const mod = await import("file://" + path.join(libDir, "index.js"));
const names = Object.keys(mod);
let hasResume = false;
for (const f of fs.readdirSync(libDir)) if (f.endsWith(".js") && fs.readFileSync(path.join(libDir, f), "utf8").includes("resumeSession")) hasResume = true;
console.log(JSON.stringify({ loaded: true, exports: names, hasDeepSeekHarness: names.includes("DeepSeekHarness"), hasResumeSession: hasResume }));
`);
  const s = sh(process.execPath, [smokeFile], { timeout: 120000 });
  try {
    const parsed = JSON.parse(s.out.trim().split("\n").pop());
    gates.smoke = { ...parsed, pass: parsed.loaded && parsed.hasDeepSeekHarness && parsed.hasResumeSession };
  } catch { gates.smoke = { pass: false, detail: tail(s.out) }; }
  if (!gates.smoke.pass) reasons.push(`SDK smoke failed: ${JSON.stringify(gates.smoke).slice(0, 500)}`);
} else { gates.smoke = { pass: false, detail: "client lib missing or build failed" }; if (gates.build.pass) reasons.push("SDK client lib/index.js missing after build"); }

// (diff audit now runs as gate 4, before any install/build exec — see above.)

const verdict = Object.values(gates).every(g => (typeof g === "object" ? g.pass : g)) ? "PASS" : "HOLD";
const prove = { version, at: nowISO(), gates, verdict, reasons, warnings };
fs.writeFileSync(path.join(stageDir, "prove.json"), JSON.stringify(prove, null, 2) + "\n");
writeStatus({ state: verdict === "PASS" ? "proven" : "held", staged_version: version, prove_verdict: verdict, prove_reasons: reasons });
log(`PROVE ${version}: ${verdict}${reasons.length ? " — " + reasons.join(" | ").slice(0, 600) : ""}`);
console.log(JSON.stringify(prove, null, 2));
process.exit(verdict === "PASS" ? 0 : 2);
