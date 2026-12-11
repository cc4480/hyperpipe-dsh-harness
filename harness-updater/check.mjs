import path from "node:path";
import { loadConfig, log, sh, pkgVersion, cmpVer, writeStatus, nowISO, npmDistIntegrity, deploymentAudit } from "./lib.mjs";

const cfg = loadConfig();
const tags = sh("npm", ["view", cfg.package, "dist-tags", "--json"], { timeout: 60000 });
const vers = sh("npm", ["view", cfg.package, "versions", "--json"], { timeout: 60000 });
if (tags.code !== 0 || vers.code !== 0) {
  log(`CHECK FAILED: npm registry query failed (dist-tags rc=${tags.code}, versions rc=${vers.code}): ${(tags.out + vers.out).trim().slice(0, 400)}`);
  writeStatus({ state: "check-failed", last_error: "npm registry query failed" });
  process.exit(1);
}
const distTags = JSON.parse(tags.out);
const allVersions = JSON.parse(vers.out);
const candidates = [...new Set([...allVersions, ...Object.values(distTags)])].filter(v => cmpVer(v, "0.0.0") !== null);
candidates.sort(cmpVer);
const latest = candidates[candidates.length - 1];

// AUDIT H4: pin the registry integrity receipts for the candidate release.
// Fail closed: missing/malformed dist.integrity|shasum for
// @deepseek-ai/dsh@latest aborts the check — a compromised registry must not
// be able to steer the updater onto unverified code. Stage re-verifies
// before any fetch/install (see stage.mjs); apply.mjs re-verifies the
// standalone tarball again. Recorded in status.json for auditability.
const dist = npmDistIntegrity(cfg.package, latest);
if (!dist) {
  log(`CHECK FAILED: npm dist integrity unavailable for ${cfg.package}@${latest} (dist.integrity/dist.shasum missing or malformed) — refusing to proceed`);
  writeStatus({ state: "check-failed", latest_available: latest, last_error: `npm dist integrity unavailable for ${cfg.package}@${latest}` });
  process.exit(1);
}
log(`CHECK: ${cfg.package}@${latest} dist.integrity=${dist.integrity.slice(0, 24)}... shasum=${dist.shasum}`);

const sdkRoot = pkgVersion(path.join(cfg.sdkTree, "package.json"));
const sdkCli = pkgVersion(path.join(cfg.sdkTree, "apps/cli/package.json"));
const standalone = pkgVersion(path.join(cfg.standaloneDir, "node_modules/@deepseek-ai/dsh/package.json"));

const sdkBehind = sdkRoot ? cmpVer(latest, sdkRoot) > 0 : true;
const standaloneBehind = standalone ? cmpVer(latest, standalone) > 0 : true;
const update_available = sdkBehind || standaloneBehind;

// P5/N5: audit what ACTUALLY runs, so a "current" status can no longer hide
// that the live service runs an unmanaged tree or a fictional unit. Read-only;
// warnings never fail the check (the residuals are owner infra decisions).
const live = deploymentAudit(cfg);
for (const w of live.warnings) log(`CHECK WARN: ${w}`);

const status = writeStatus({
  last_error: null,
  checked_at: nowISO(),
  latest_available: latest,
  latest_integrity: dist.integrity,
  latest_shasum: dist.shasum,
  dist_tags: distTags,
  surfaces: {
    sdk_tree: { path: cfg.sdkTree, version_root: sdkRoot, version_cli: sdkCli, behind: sdkBehind },
    standalone: { path: cfg.standaloneDir, version: standalone, behind: standaloneBehind },
  },
  update_available,
  live,
  state: update_available ? "update-available" : "current",
});
log(`CHECK: latest=${latest} (alpha dist-tag=${distTags.alpha ?? "n/a"}) sdk_tree=${sdkRoot}/${sdkCli} standalone=${standalone} update_available=${update_available}`);
console.log(JSON.stringify(status, null, 2));
