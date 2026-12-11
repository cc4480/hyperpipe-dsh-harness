# DeepSeek Harness Updater

Keeps the Anything app current with DeepSeek's harness releases automatically,
carrying Carlos's code-mode line forward onto each new release. Built on
Carlos's order of 2026-12-09: "every time they update, I want my app to update."

## How a release flows

1. **CHECK** (daily, via `harness-updater.timer`, or `run.sh check`): reads the
   npm registry for `@deepseek-ai/dsh` (the release channel; the harness line
   rides the `alpha` dist-tag), compares against both live surfaces — the SDK
   tree at `hyperpipe-dsh/deepseek-harness` and `.dsh-standalone`'s installed
   dsh — and writes `status.json`.
2. **STAGE** (only when a surface is behind): clones the pristine upstream
   release (github.com/deepseek-ai/deepseek-harness, resolved by version) into
   `staging/<version>/tree` and applies the code-mode line artifact from
   `line/` (patches + manifest). The staged result is committed in its own
   git repo so the diff can be audited exactly.
3. **PROVE — the gate** (`staging/<version>/prove.json`): disk preflight
   (>=2 GB free), version receipts, code-mode markers present, and — **before
   any install/build exec** — a diff audit proving the staged tree differs
   from the pristine release by exactly the line's footprint
   (`line/manifest.json`); audits are inert inspection, while install/build
   execute staged lifecycle scripts, so unverified staged code is never
   executed. Only then `pnpm install --frozen-lockfile` + the repo's own full
   `pnpm run build`, and a fresh-process SDK-client smoke (loads the client
   the way `ui/src/lib/harness.ts` does; requires the `DeepSeekHarness`
   export and `resumeSession`). **Any failure = HOLD: the live tree is never
   touched and the reason is logged verbatim.** Integrity (AUDIT H4) is
   verified fail-closed before staging: npm `dist.integrity`/`shasum` for
   `@deepseek-ai/dsh@<version>` (check + stage + standalone bump), and the
   pristine git ref must be a `git verify-tag`-passing annotated tag or a
   commit pinned in `config.pins.commits` (upstream `dsh-v*` tags are
   lightweight, so the pinned commit is the trust anchor).
4. **APPLY** (only on PASS): the live SDK tree is moved to
   `backups/<date>-sdk-<oldversion>` and the staged tree takes its place at
   the same path (the app's `STUDIO_DSH_SDK_PATH` does not change); the
   standalone surface is bumped via npm if behind: the exact release
   tarball named by the verified registry metadata is downloaded and its
   bytes checked against `dist.integrity`/`shasum` BEFORE install (fail
   closed, AUDIT H4; the version itself is never re-resolved). The live
   lock pins the OLD tarball, so a bump installs the verified local file
   and then restores registry semantics in `package.json`/`package-lock.json`;
   ROLLBACK still installs the lock-pinned OLD tarball from the npm cache.
   The pin-check freeze on that tree is thawed before and re-frozen after
   each write — see `apply.mjs`;
   the REAL app units restart (P5/N5: `anything-ui`, plus
   `hyperpipe-dsh-web` when the standalone surface was bumped; a `null`
   unit entry is a skipped surface). Before any swap, apply refuses if a
   configured unit does not exist (`systemctl --user cat`), and after the
   swap it verifies the tree at `sdkTree` really reads `<version>` (the
   same version binding the standalone bump has). A failed restart or a
   version mismatch rolls back. Receipts are verified (app 200, `/api/tools` real
   data, selfcheck, catalog — **all** must pass). Any failed receipt
   triggers **automatic rollback** to the backup, restoring the standalone
   from the local npm cache (no mid-rollback re-download). Backups are
   pruned to the newest 3 per kind after a successful apply.
   After a successful apply, the line artifact is rebuilt against the new
   base so the next release starts from a current patch set.
5. **SCHEDULE**: `harness-updater.timer` (systemd user timer, daily,
   randomized delay, persistent) runs the full pipeline via
   `harness-updater.service`. The unit files (`harness-updater.service`,
   `harness-updater.timer`) live in this tree but are **not installed**
   until the owner runs:

   ```bash
   install -m644 harness-updater/harness-updater.{service,timer} ~/.config/systemd/user/
   systemctl --user daemon-reload && systemctl --user enable --now harness-updater.timer
   ```

   Until then the updater is manual-only: `run.sh check|update|status`,
   plus `stage|prove|apply <version>` and `line-build` for individual phases.
   `HARNESS_UPDATER_DRY_RUN=1 run.sh update` stops after the prove gate.

## Live deployment (P5/N5)

What actually runs on this box (verified 2026-12-11 via `systemctl --user cat`):

| Surface | Real unit | What it runs | Managed here? |
| --- | --- | --- | --- |
| App (127.0.0.1:3456) | `anything-ui.service` | `ui/scripts/start-standalone.cjs` from `/home/celos/super-anything/ui` (Next.js standalone + app-gate + harness-proxy). Loads the SDK client at runtime from `STUDIO_DSH_SDK_PATH` in `ui/.env.local`, which points inside `sdkTree`. | Yes — swapping `sdkTree` + restarting `anything-ui` reaches it. |
| Standalone (`~/.dsh-standalone`) | none (consumed by the superagent bridge, `DSH_HOME=.dsh-standalone/home`) | `@deepseek-ai/dsh` npm install | Yes — the npm bump surface. |
| Harness web (:3080) | `hyperpipe-dsh-web.service` | `/home/celos/Desktop/hyperpipe-dsh-app/hyperpipe-dsh-harness` (`apps/cli/lib/bin.js web`) | **No** — see gap below. |
| Superagent bridge | none | `repos/superagent/scripts/studio-start.sh` (detached, pidfile) | No unit; `units.superagent=null` skips it. |

The old config named `anything-app`, `anything-harness-web`,
`anything-superagent` — none of those units exist. Restarts silently failed,
the live app was never restarted, and receipts passed against stale
in-memory code. Fixed: `config.units` now names real units, apply refuses
missing units before any swap, and `check.mjs` records a read-only `live`
audit (unit fragment paths, working directories, the app SDK binding) in
`status.json`.

**Open gaps (owner infra decisions, not code):**

1. `hyperpipe-dsh-web.service` runs the Desktop checkout, which this updater
   does not manage (AUDIT-PASS3 P5: it was 0.2.3-alpha.3 with uncommitted
   changes). Security updates to `sdkTree` never reach that service.
   `check.mjs` reports it as `live.unmanagedLiveTree` + a WARN line. Fixing
   it means either pointing the unit at `sdkTree` or bringing the Desktop
   checkout under management — both need the owner (unit edit + restart).
2. The superagent bridge has no unit, so a standalone bump cannot restart
   it; it picks the new code up on its next manual start. Unit-izing it is
   an owner decision.
3. `harness-updater.service`/`.timer` are still not installed (see SCHEDULE
   above); the updater is manual-only until the owner installs them.

## Tests

```bash
node --test harness-updater/tests/*.test.mjs
```

Isolated: every test builds a throwaway sandbox (temp dirs, fake live trees,
a local receipts HTTP server on an ephemeral loopback port) and stubs
`systemctl`/`npm` via PATH shims. No real unit is ever touched, no real
update/apply runs against live, no registry access.

## Layout

- `run.sh`, `update.mjs` — entry point + orchestrator (with run lock)
- `check.mjs`, `stage.mjs`, `prove.mjs`, `apply.mjs`, `line-build.mjs`, `lib.mjs`
- `config.json` — package, pristine repo, surface paths, markers, real units
  (`deployment` documents what each unit runs and the open gaps)
- `tests/` — isolated `node --test` suite (sandboxed apply/check, PATH shims)
- `line/` — the code-mode line as a portable patch set + `manifest.json`
  (previous artifacts archived under `line/prev-*/`)
- `staging/<version>/` — staged tree, `stage.json`, `prove.json`, build logs
- `cache/` — upstream mirror clone + pristine checkouts used for line rebuilds
- `backups/` — dated backups of every replaced live tree / standalone manifest
- `logs/updater.log` — append-only run log with timestamps and verdicts
- `status.json` — always the latest state

## Notes

- Builds wait out other trees' builds (bounded) instead of stacking on this
  4-thread box.
- The gate's build is the repo's own `pnpm run build`. A scoped
  `build:lib:client` was tried and rejected: it fails on codegen-dependent
  test types that only the full build produces (proven 2026-12-09).
- `pnpm install` runs `--frozen-lockfile` (AUDIT H4): the line patch carries
  `pnpm-lock.yaml` (see `line/manifest.json`), so the staged lockfile is
  reproduced exactly instead of re-resolving against the registry at prove
  time. (Earlier builds skipped the flag because workspace manifests change
  under the line — the lockfile in the patch already accounts for that.)
- Disk preflight: stage/prove/apply refuse to run with <2 GB free
  (`config.minFreeGB`). Backups keep the newest 3 per kind
  (`-sdk-`/`-standalone-`); older are pruned after a successful apply.
