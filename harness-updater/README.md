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
   standalone surface is bumped via npm if behind (integrity-verified,
   installed from the lockfile-pinned cached tarball — never a fresh
   re-resolution, never `--no-audit`; the pin-check freeze on that tree is
   thawed before and re-frozen after the write — see `apply.mjs`);
   the app units restart; receipts are verified (app 200, `/api/tools` real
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

## Layout

- `run.sh`, `update.mjs` — entry point + orchestrator (with run lock)
- `check.mjs`, `stage.mjs`, `prove.mjs`, `apply.mjs`, `line-build.mjs`, `lib.mjs`
- `config.json` — package, pristine repo, surface paths, markers, units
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
