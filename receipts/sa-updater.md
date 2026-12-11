# Receipt — sa-updater (P5/N5)

- Tree: tree-a8eedc9a1582cd70; task: p5-updater. Agent: sa-updater. Date: 2026-12-11.
- Scope: harness-updater/ only. No service restart. No live apply. No credentials. No commit/push.

## Result: OK

## Findings (receipts)

1. The updater is harness-updater/ (apply.mjs, check.mjs, stage.mjs, prove.mjs, update.mjs, lib.mjs, config.json, run.sh).
2. The old config units were fictional. `systemctl --user cat anything-app.service` (and anything-harness-web, anything-superagent) returns "No files found". Restarts in apply.mjs silently failed; the live app was never restarted.
3. The live app is anything-ui.service (enabled, active). It runs ui/scripts/start-standalone.cjs from /home/celos/super-anything/ui (Next.js standalone, 127.0.0.1:3456). Evidence: `systemctl --user cat anything-ui.service`.
4. The live app loads the SDK client at runtime from STUDIO_DSH_SDK_PATH in ui/.env.local = /home/celos/super-anything/hyperpipe-dsh/deepseek-harness/packages/sdk/client/lib/index.js (ui/src/lib/harness.ts:211-217). That is config.sdkTree. So the sdkTree swap DOES reach the live app, but only after anything-ui restarts.
5. hyperpipe-dsh-web.service (enabled, active) runs /home/celos/Desktop/hyperpipe-dsh-app/hyperpipe-dsh-harness (apps/cli/lib/bin.js web, port 3080). That tree is NOT managed by the updater (AUDIT-PASS3.md:74-78). Gap documented; owner decision.
6. The superagent bridge has no unit. repos/superagent/scripts/studio-start.sh starts it detached with DSH_HOME=.dsh-standalone/home.
7. Latent bug found by the new tests: installStandalone installed the tarball pinned in the LIVE package-lock — the OLD version. A standalone bump could never succeed; the version binding (old apply.mjs:159) always rolled back.
8. harness-updater.service/.timer are not installed (`systemctl --user cat harness-updater.service` → No files found). Updater is manual-only (README SCHEDULE).

## Changes

- harness-updater/config.json: units = { app: "anything-ui", harnessWeb: "hyperpipe-dsh-web", superagent: null }; added uiDir and a deployment block documenting each surface and the open gaps.
- harness-updater/lib.mjs: added unitExists, unitActive, missingUnits, showUnit (parses KEY=VALUE; systemd prints its own order), readEnvValue (one key only), deploymentAudit, fetchVerifiedTarball (sha512+sha1 byte verification, fail closed); npmDistIntegrity now also returns dist.tarball (https required; http only for loopback tests); pruneBackups accepts an injected dir.
- harness-updater/apply.mjs: unit preflight refuses missing units BEFORE any swap (apply.mjs:32-49); SDK tree version binding after swap (apply.mjs:190-193); restart gates on rc AND is-active, failure rolls back (apply.mjs:220-221); standalone bump installs the byte-verified release tarball, then restores registry semantics in package.json/package-lock (apply.mjs:69-101, 205-215); rollback still uses the lock-pinned OLD tarball. Standalone binding check now at apply.mjs:215 (was :159).
- harness-updater/check.mjs: read-only live deployment audit in status.json (live.units, live.appSdkBinding, live.unmanagedLiveTree, live.warnings); WARN log lines; never fails the check (check.mjs:43-58).
- harness-updater/README.md: APPLY section updated; new "Live deployment (P5/N5)" section with the unit table and the 3 open gaps; Tests section.
- harness-updater/tests/: helpers.mjs (temp-dir sandboxes, loopback receipts server, PATH shims), shims/systemctl + shims/npm (fake; never touch real systemd/registry), apply.test.mjs (9 tests), check.test.mjs (3 tests), lib.test.mjs (3 tests).

## Tests

- Command: `node --test harness-updater/tests/*.test.mjs` → 15 tests, 15 pass, 0 fail.
- Isolation: every apply/check run is a child process in a fresh temp dir with fake live trees and PATH shims for systemctl/npm; receipts go to an ephemeral 127.0.0.1 test server. No real unit touched, no registry access, no live apply.
- Coverage: happy path (real units only, versions bound, manifests repaired); standalone-only apply; fictional-unit refusal before swap; rollback on failed selfcheck receipt; rollback on standalone version mismatch; rollback on tarball integrity mismatch; rollback on SDK version mismatch; rollback on failed restart; no-op; check audit (unmanaged tree, fictional unit, broken SDK binding); lib helpers.
- `node --check` passes for apply.mjs, check.mjs, lib.mjs, stage.mjs, prove.mjs, update.mjs.
- Read-only live audit (no writes): missingUnits=[]; anything-ui active (WorkingDirectory=/home/celos/super-anything/ui); hyperpipe-dsh-web active (WorkingDirectory=/home/celos/Desktop/hyperpipe-dsh-app/hyperpipe-dsh-harness); appSdkBinding.boundToSdkTree=true; unmanagedLiveTree warning present.

## Residuals (owner infra decisions — not done)

1. hyperpipe-dsh-web.service runs the unmanaged Desktop checkout. Aligning it (point the unit at sdkTree, or bring the Desktop checkout under management) needs a unit edit + service restart by the owner. check.mjs now reports it as live.unmanagedLiveTree + WARN.
2. The superagent bridge has no systemd unit; a standalone bump cannot restart it. units.superagent=null skips it. Unit-izing it is an owner decision.
3. harness-updater.service/.timer remain uninstalled; the updater stays manual-only until the owner installs them (README SCHEDULE).
4. A real end-to-end apply was NOT run (forbidden by task). The verified-tarball bump path is proven only in sandbox; the first real bump should be owner-supervised (HARNESS_UPDATER_DRY_RUN=1 first).

## Not checked

- Real registry behavior for dist.tarball fetch (sandbox shim only).
- pin-check re-baselining after a real bump (deploy/ bins, other agent scope).
- ui/ code (read-only inspection only; no ui edits).