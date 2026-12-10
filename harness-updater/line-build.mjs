import fs from "node:fs";
import path from "node:path";
import { ROOT, loadConfig, log, sh, stamp, nowISO, exists } from "./lib.mjs";

// Builds harness-updater/line/: Carlos's code-mode line as a portable patch set
// (line.patch + wiring.patch + manifest.json) against a pristine base.
// Modes:
//   (default) git-refs: from the live SDK repo's branches (config.lineRefs).
//   tree: line-build.mjs --pristine <dir> --line <dir> --base-version <v>
//         (post-apply refresh: diff a pristine checkout vs the live tree)
const cfg = loadConfig();
const lineDir = path.join(ROOT, "line");
fs.mkdirSync(lineDir, { recursive: true });
const args = process.argv.slice(2);
const argVal = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };

function archivePrev() {
  if (exists(path.join(lineDir, "manifest.json"))) {
    const prev = path.join(lineDir, `prev-${stamp()}`);
    fs.mkdirSync(prev, { recursive: true });
    for (const f of ["line.patch", "wiring.patch", "manifest.json"])
      if (exists(path.join(lineDir, f))) fs.copyFileSync(path.join(lineDir, f), path.join(prev, f));
  }
}

let manifest;
if (argVal("--pristine") && argVal("--line")) {
  const pristine = argVal("--pristine"), lineTree = argVal("--line");
  const tmp = path.join(ROOT, "cache", `linebuild-${stamp()}`);
  fs.mkdirSync(tmp, { recursive: true });
  sh("git", ["init", "-q", tmp]);
  sh("rsync", ["-a", "--delete", "--exclude", ".git", "--exclude", "node_modules", pristine + "/", tmp + "/"]);
  sh("git", ["-C", tmp, "add", "-A"]);
  sh("git", ["-C", tmp, "-c", "user.email=updater@localhost", "-c", "user.name=harness-updater", "commit", "-qm", "pristine base"]);
  sh("rsync", ["-a", "--delete", "--exclude", ".git", "--exclude", "node_modules", lineTree + "/", tmp + "/"]);
  sh("git", ["-C", tmp, "add", "-A"]);
  const diff = sh("git", ["-C", tmp, "diff", "--cached", "--binary"]);
  const names = sh("git", ["-C", tmp, "diff", "--cached", "--name-only"]);
  archivePrev();
  fs.writeFileSync(path.join(lineDir, "line.patch"), diff.out);
  if (exists(path.join(lineDir, "wiring.patch"))) fs.rmSync(path.join(lineDir, "wiring.patch"));
  manifest = {
    built_at: nowISO(), mode: "tree-diff", base_version: argVal("--base-version") || "unknown",
    pristine_source: pristine, line_source: lineTree,
    files: names.out.trim().split("\n").filter(Boolean),
    markers: cfg.markers,
  };
  sh("rm", ["-rf", tmp]);
} else {
  const repo = cfg.sdkTree, refs = cfg.lineRefs;
  const git = (a) => sh("git", ["-C", repo, ...a]);
  const mb = git(["merge-base", refs.base, refs.line]).out.trim();
  const mbW = git(["merge-base", refs.line, refs.wiring]).out.trim();
  if (!mb) { log("LINE-BUILD FAILED: no merge-base between base and line refs"); process.exit(1); }
  const linePatch = git(["diff", "--binary", `${mb}..${refs.line}`]);
  const wiringPatch = git(["diff", "--binary", `${mbW}..${refs.wiring}`]);
  const names = git(["diff", "--name-only", `${mb}..${refs.line}`]).out.trim().split("\n").filter(Boolean);
  const wnames = git(["diff", "--name-only", `${mbW}..${refs.wiring}`]).out.trim().split("\n").filter(Boolean);
  const baseVer = JSON.parse(git(["show", `${mb}:package.json`]).out).version;
  archivePrev();
  fs.writeFileSync(path.join(lineDir, "line.patch"), linePatch.out);
  fs.writeFileSync(path.join(lineDir, "wiring.patch"), wiringPatch.out);
  manifest = {
    built_at: nowISO(), mode: "git-refs", base_version: baseVer, base_commit: mb,
    line_ref: refs.line, line_commit: git(["rev-parse", refs.line]).out.trim(),
    wiring_ref: refs.wiring, wiring_commit: git(["rev-parse", refs.wiring]).out.trim(),
    wiring_base: mbW,
    files: [...new Set([...names, ...wnames])],
    markers: cfg.markers,
  };
}
fs.writeFileSync(path.join(lineDir, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
log(`LINE-BUILD ok: mode=${manifest.mode} base=${manifest.base_version} files=${manifest.files.length} patch_bytes=${fs.statSync(path.join(lineDir, "line.patch")).size}`);
console.log(JSON.stringify(manifest, null, 2));
