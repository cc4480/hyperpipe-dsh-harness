import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

export const ROOT = path.dirname(fileURLToPath(import.meta.url));
export const STATUS_PATH = path.join(ROOT, "status.json");
export const LOG_PATH = path.join(ROOT, "logs", "updater.log");

export function loadConfig() {
  return JSON.parse(fs.readFileSync(path.join(ROOT, "config.json"), "utf8"));
}
export function nowISO() { return new Date().toISOString(); }
export function stamp() { return new Date().toISOString().replace(/[:.]/g, "-"); }

export function log(msg) {
  const line = `[${nowISO()}] ${msg}`;
  console.log(line);
  fs.mkdirSync(path.dirname(LOG_PATH), { recursive: true });
  fs.appendFileSync(LOG_PATH, line + "\n");
}
export function readStatus() {
  try { return JSON.parse(fs.readFileSync(STATUS_PATH, "utf8")); }
  catch { return { state: "idle" }; }
}
export function writeStatus(patch) {
  const s = { ...readStatus(), ...patch, status_updated_at: nowISO() };
  fs.writeFileSync(STATUS_PATH, JSON.stringify(s, null, 2) + "\n");
  return s;
}
export function sh(cmd, args, opts = {}) {
  try {
    const out = execFileSync(cmd, args, {
      encoding: "utf8", maxBuffer: 64 * 1024 * 1024,
      timeout: opts.timeout ?? 120000, cwd: opts.cwd, env: { ...process.env, ...(opts.env || {}) },
    });
    return { code: 0, out: out ?? "" };
  } catch (e) {
    return { code: e.status ?? 1, out: ((e.stdout ?? "") + (e.stderr ?? "")).toString() };
  }
}
export function pkgVersion(file) {
  try { return JSON.parse(fs.readFileSync(file, "utf8")).version ?? null; }
  catch { return null; }
}
// Minimal semver compare for the dsh line: core x.y.z + prerelease (alpha|beta|rc).N
export function parseVer(v) {
  const m = /^(\d+)\.(\d+)\.(\d+)(?:-([a-zA-Z]+)\.?(\d+)?)?/.exec(String(v).trim());
  if (!m) return null;
  return { core: [+m[1], +m[2], +m[3]], pre: m[4] ? [m[4], +(m[5] ?? 0)] : null };
}
const PRE_RANK = { alpha: 1, beta: 2, rc: 3 };
export function cmpVer(a, b) {
  const pa = parseVer(a), pb = parseVer(b);
  if (!pa || !pb) return null;
  for (let i = 0; i < 3; i++) if (pa.core[i] !== pb.core[i]) return pa.core[i] < pb.core[i] ? -1 : 1;
  if (!pa.pre && !pb.pre) return 0;
  if (!pa.pre) return 1;
  if (!pb.pre) return -1;
  const ra = PRE_RANK[pa.pre[0]] ?? 0, rb = PRE_RANK[pb.pre[0]] ?? 0;
  if (ra !== rb) return ra < rb ? -1 : 1;
  return pa.pre[1] === pb.pre[1] ? 0 : (pa.pre[1] < pb.pre[1] ? -1 : 1);
}
export function exists(p) { return fs.existsSync(p); }

// --- AUDIT H4/H5/M5 helpers -------------------------------------------------
// Free disk at `dir` in GiB (null if statfs unavailable). Callers fail closed
// on null: an unmeasurable disk is treated as a failed preflight.
export function freeGBAt(dir) {
  try {
    const s = fs.statfsSync(dir);
    return (s.bavail * s.bsize) / 1024 ** 3;
  } catch { return null; }
}
export function diskOk(dir, minGB) {
  const free = freeGBAt(dir);
  return { ok: free !== null && free >= minGB, freeGB: free === null ? null : +free.toFixed(2), minGB };
}
// npm dist integrity for pkg@version: { integrity, shasum } or null when the
// registry response is missing/malformed. Fail-closed callers treat null as
// fatal — misbehaving registry metadata must never pass silently (H4).
export function npmDistIntegrity(pkg, version) {
  const r = sh("npm", ["view", `${pkg}@${version}`, "dist.integrity", "dist.shasum", "--json"], { timeout: 60000 });
  if (r.code !== 0) return null;
  let d; try { d = JSON.parse(r.out); } catch { return null; }
  // npm flattens the dotted field paths: {"dist.integrity": ..., "dist.shasum": ...}
  const integrity = d?.["dist.integrity"] ?? d?.integrity, shasum = d?.["dist.shasum"] ?? d?.shasum;
  if (typeof integrity !== "string" || !/^sha512-[A-Za-z0-9+/=]+$/.test(integrity)) return null;
  if (typeof shasum !== "string" || !/^[0-9a-f]{40}$/.test(shasum)) return null;
  return { integrity, shasum };
}
// Backup retention (M5): backups/ holds timestamp-prefixed dirs
// (<ts>-sdk-<ver>, <ts>-standalone-<ver>); keep the newest `keepPerKind` of
// each kind (lexicographic name order == chronological), prune the rest.
// Returns the pruned entry names; never touches the newest entries.
export function pruneBackups(keepPerKind = 3) {
  const dir = path.join(ROOT, "backups");
  const pruned = [];
  if (!exists(dir)) return pruned;
  const names = fs.readdirSync(dir).sort().reverse(); // newest first
  for (const kind of ["-sdk-", "-standalone-"]) {
    const mine = names.filter(n => n.includes(kind));
    for (const old of mine.slice(keepPerKind)) {
      fs.rmSync(path.join(dir, old), { recursive: true, force: true });
      pruned.push(old);
    }
  }
  return pruned;
}
