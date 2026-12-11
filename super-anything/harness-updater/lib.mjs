import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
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

// --- P5/N5: real-unit helpers ----------------------------------------------
// The updater may only restart units that actually exist. `systemctl --user
// cat <name>.service` exits non-zero ("No files found") for a fictional unit,
// so apply can fail closed BEFORE any swap instead of silently no-oping.
export function unitExists(unit) {
  if (!unit) return false;
  return sh("systemctl", ["--user", "cat", `${unit}.service`], { timeout: 30000 }).code === 0;
}
export function unitActive(unit) {
  if (!unit) return false;
  const r = sh("systemctl", ["--user", "is-active", unit], { timeout: 30000 });
  return r.code === 0 && r.out.trim() === "active";
}
// Configured units that do not exist (null entries are skipped surfaces).
export function missingUnits(units) {
  return Object.values(units ?? {}).filter(Boolean).filter(u => !unitExists(u));
}
// `systemctl --user show -p A -p B <unit>` prints KEY=VALUE lines in
// systemd's OWN order (not argument order) — parse by key. Returns null
// when the unit cannot be shown; a missing unit yields empty values.
export function showUnit(unit, props) {
  const args = ["--user", "show", unit, ...props.flatMap(p => ["-p", p])];
  const r = sh("systemctl", args, { timeout: 30000 });
  if (r.code !== 0) return null;
  const map = {};
  for (const line of r.out.split("\n")) {
    const i = line.indexOf("=");
    if (i > 0) map[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  if (!Object.keys(map).length) return null;
  return props.map(p => map[p] ?? "");
}
// Read ONE variable from a dotenv-style file. Returns only that key's value
// (or null); no other line is ever returned or logged. Used for the app's
// STUDIO_DSH_SDK_PATH binding — a path, not a credential.
export function readEnvValue(file, key) {
  let text; try { text = fs.readFileSync(file, "utf8"); } catch { return null; }
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line.startsWith(`${key}=`)) continue;
    let value = line.slice(key.length + 1).trim();
    const quote = value[0];
    if (quote === '"' || quote === "'") {
      const end = value.indexOf(quote, 1);
      value = end > 0 ? value.slice(1, end) : value.slice(1);
    } else {
      value = value.replace(/\s+#.*$/, "").trim();
    }
    return value || null;
  }
  return null;
}
// Read-only audit of what actually runs, for check.mjs (P5: a "current"
// status is false when the live service runs an unmanaged tree). Never
// fails the check — the residuals are owner infra decisions — but every
// gap is recorded in status.json and logged as a warning.
export function deploymentAudit(cfg) {
  const out = { units: {}, warnings: [] };
  for (const [role, unit] of Object.entries(cfg.units ?? {})) {
    if (!unit) { out.units[role] = { unit: null, exists: false, skipped: true }; continue; }
    const vals = showUnit(unit, ["FragmentPath", "WorkingDirectory", "ActiveState"]);
    const info = {
      unit,
      exists: !!vals && !!vals[0],
      fragment: vals?.[0] || null,
      workingDirectory: vals?.[1] || null,
      activeState: vals?.[2] || null,
    };
    out.units[role] = info;
    if (!info.exists) out.warnings.push(`configured unit ${unit} (role ${role}) does not exist — apply will refuse until config.units is fixed`);
  }
  if (cfg.uiDir) {
    const envFile = path.join(cfg.uiDir, ".env.local");
    const sdkPath = readEnvValue(envFile, "STUDIO_DSH_SDK_PATH");
    const bound = !!sdkPath && path.resolve(sdkPath).startsWith(path.resolve(cfg.sdkTree) + path.sep);
    out.appSdkBinding = { envFile, key: "STUDIO_DSH_SDK_PATH", value: sdkPath, boundToSdkTree: bound };
    if (!bound) out.warnings.push(`app SDK binding broken: ${envFile} STUDIO_DSH_SDK_PATH=${sdkPath ?? "(unset)"} does not point inside sdkTree ${cfg.sdkTree} — the live app would not load the updated SDK`);
  }
  const hw = out.units.harnessWeb;
  if (hw?.exists && hw.workingDirectory && path.resolve(hw.workingDirectory) !== path.resolve(cfg.sdkTree)) {
    out.unmanagedLiveTree = { unit: hw.unit, workingDirectory: hw.workingDirectory, managedTree: cfg.sdkTree };
    out.warnings.push(`live ${hw.unit} runs ${hw.workingDirectory}, not the managed sdkTree ${cfg.sdkTree} — updater changes never reach that service (owner infra decision, AUDIT-PASS3 P5)`);
  }
  return out;
}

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
  const r = sh("npm", ["view", `${pkg}@${version}`, "dist.integrity", "dist.shasum", "dist.tarball", "--json"], { timeout: 60000 });
  if (r.code !== 0) return null;
  let d; try { d = JSON.parse(r.out); } catch { return null; }
  // npm flattens the dotted field paths: {"dist.integrity": ..., "dist.shasum": ...}
  const integrity = d?.["dist.integrity"] ?? d?.integrity, shasum = d?.["dist.shasum"] ?? d?.shasum;
  const tarball = d?.["dist.tarball"] ?? d?.tarball;
  if (typeof integrity !== "string" || !/^sha512-[A-Za-z0-9+/=]+$/.test(integrity)) return null;
  if (typeof shasum !== "string" || !/^[0-9a-f]{40}$/.test(shasum)) return null;
  // https only in production; plain http is accepted solely for loopback
  // (isolated test servers), never for a remote host.
  const urlOk = typeof tarball === "string" && (/^https:\/\/\S+$/.test(tarball) || /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?\/\S*$/.test(tarball));
  if (!urlOk) return null;
  return { integrity, shasum, tarball };
}
// Download the EXACT release tarball named by verified registry metadata and
// verify its bytes locally before anything installs it (AUDIT H4, fail
// closed). The version is never re-resolved: it is the caller's argument,
// pinned by check/stage/prove. Returns { ok, bytes } or { ok:false, reason }.
export async function fetchVerifiedTarball(dist, destFile) {
  try {
    const res = await fetch(dist.tarball);
    if (!res.ok) return { ok: false, reason: `tarball fetch HTTP ${res.status}` };
    const buf = Buffer.from(await res.arrayBuffer());
    const sha512 = "sha512-" + createHash("sha512").update(buf).digest("base64");
    const shasum = createHash("sha1").update(buf).digest("hex");
    if (sha512 !== dist.integrity) return { ok: false, reason: "sha512 integrity mismatch" };
    if (shasum !== dist.shasum) return { ok: false, reason: "shasum mismatch" };
    fs.mkdirSync(path.dirname(destFile), { recursive: true });
    fs.writeFileSync(destFile, buf);
    return { ok: true, bytes: buf.length };
  } catch (e) { return { ok: false, reason: String(e.message) }; }
}
// Backup retention (M5): backups/ holds timestamp-prefixed dirs
// (<ts>-sdk-<ver>, <ts>-standalone-<ver>); keep the newest `keepPerKind` of
// each kind (lexicographic name order == chronological), prune the rest.
// Returns the pruned entry names; never touches the newest entries.
export function pruneBackups(keepPerKind = 3, dir = path.join(ROOT, "backups")) {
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
