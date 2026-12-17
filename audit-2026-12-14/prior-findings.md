# Prior findings verification — 2026-12-14

Result: PARTIAL — 5 fixed, 6 partial, 1 open, 0 stale.

Root: `/home/celos/Desktop/hyperpipe-dsh-app`.
Method: read-only checks against current source, git state, systemd state, live listeners, and test suites. Only this report was written.
Prior reports read: `AUDIT-REPORT-2026-12-11.md`, `FIXES-2026-12-11.md`.

## Status table

| ID | Status | Short result |
|----|--------|--------------|
| H1 | PARTIAL | Core fixes committed and live. Relative-path case and indented Python line remain broken. |
| H2 | PARTIAL | Tailnet exposure removed. Harness lane is still fail-open and enabled on loopback. |
| M1 | FIXED | Installed bundle has 0 PostHog key and 0 beacon host. |
| M2 | PARTIAL | Dirty tree is smaller. 3 modified files and 1 untracked `.bak` remain. Test gaps remain. |
| M3 | PARTIAL | Bearer code committed and tested. Live listener is an orphan process without the key; no-auth POST returns 400, not 401. |
| M4 | FIXED | `sourceTruncated` propagates. Tool-web suite 129/129. |
| L1 | FIXED | `start-app.sh` exists and matches the desktop entry. |
| L2 | PARTIAL | README helper text is gone. README defaults are stale. Historical report is unchanged. |
| L3 | FIXED | Vault is 700/600. Retention is 30 days. Originals still store raw text without a secret scan. |
| L4 | FIXED | YAML-aware masker exists. 27/27 tests. Manual use only. |
| L5 | PARTIAL | Consumer is identified. Second password still exists. |
| L6 | OPEN | Artifacts root is absent. `ui-artifacts` has 0 tests. Info item, benign. |

---

## H1 — STE compressor alters structured tool output

Status: PARTIAL.

Receipts (fixed parts):
- `ste-converter/converter.mjs:90-128` detects structured lines. `:51-72` protects IPs, paths, file names, identifiers. `:271-350` keeps line boundaries in Facts. `:312-325` uses exact-byte dedup for structured lines.
- `plugins/ste-compressor/index.mjs:242-245` fails closed on spill failure. `:142-156` prunes originals after `retentionDays` (default 30 at `:43`).
- Commit `61b06c2` (root) contains the accuracy fixes. Root `git status` shows `plugins/ste-compressor/index.mjs` modified (2026-12-12 STE-lite tuning: `thresholdChars: 12000`, `skipTools: ['read','codemode_execute']`, `maxFacts: 48` at `:30,35,37`). Harness `packages/bundle/web-app/cordis.patch.yml:693-699` has the same uncommitted tuning.
- Live evidence: `vault/logs/ste-originals/2026-12-15T02-19-26-161Z-bash.txt` (13007 B) and accounting row at `2026-12-15T02:19:54.968Z` (`originalChars: 13647`, `replacementChars: 8942`, `spilledTo` set). These show the 12000 threshold is active in `hyperpipe-dsh-web` (active since 2026-12-14 20:11:05).
- Tests: `cd ste-converter && node test.mjs` -> 70 passed, 0 failed, exit 0. `cd plugins/ste-compressor && node test.mjs` -> 59 PASS, 0 FAIL, ALL PASS, exit 0.
- Reproduction checks:
  - `summarize(ss_text)` kept all 3 LISTEN rows with correct IPs (`127.0.0.1:4096`, `127.0.0.1:4097`, `0.0.0.0:5173`).
  - `convert('Listener 127.0.0.1:4096')` -> `Listener 127.0.0.1:4096.`
  - `convert('if (!r) throw new Error(e)')` -> unchanged.
  - `convert('execute-command delete-file verify-config')` -> unchanged.

Residual issues:
1. Relative path still gets capitalized: `convert('ste/FINAL-REPORT.md')` -> `Ste/FINAL-REPORT.md.`. Cause: path regex `converter.mjs:57` needs a leading `/`, `~`, or `.`; file regex `:68` starts after the `/`; `:218` capitalizes the first character.
2. Indented Python line is still rewritten: `convert('def f():\n    x = 1\n    return x')` -> `def f():\nX = 1.\n    return x`. Cause: `x = 1` is not structured (`converter.mjs:101` env regex needs no space), so `:250-251` sends it to prose conversion, which trims (`:169-175`) and capitalizes.
3. Prose dedup still masks digits: `converter.mjs:327` `s.line.replace(/\d+/g, '#')`. Repro: 3 prose lines `The server started on port 1/2/3` -> 1 fact plus declared `(+2 near-identical lines collapsed; full text in saved original)`. This is declared, not silent.
4. `Numbers:` and `Paths:` lists are still appended out of context: `index.mjs:223-235`.
5. Preserved-number check is still skipped when `truncated` is true: `index.mjs:240`. The spill is now fail-closed, so the loss is recoverable.
6. `plugins/ste-compressor/README.md:3` says default `thresholdChars` 4000; current default and live config are 12000. README also says `maxFacts` default 24 and `skipTools` mentions only `read`.

## H2 — Unauthenticated OpenUI dev server on tailnet

Status: PARTIAL.

Receipts:
- Loopback binding fixed: `openui-standalone/start-openui.sh:27` `HOST="${OPENUI_HOST:-127.0.0.1}"`; `:90,:92` pass `--host "$HOST"`.
- Live listener: `ss -ltnp` -> `LISTEN 127.0.0.1:5173` (pid 2348859). No tailnet listener on 5173.
- Profile: `~/.dsh/profiles/web/cordis.patch.yml:276-283` sets `ui-openui-studio` `disabled: true`.
- OpenUI git: clean `main`, commits `7db8047` (loopback + default-deny) and `7ded322` (bearer gate). `examples/app-frameworks/svelte/src/lib/server/laneAuth.ts` and `tests/laneAuth.test.mjs` are tracked.
- Lane auth tests: `node --experimental-strip-types --test tests/laneAuth.test.mjs` -> 15 tests, 15 pass, 0 fail, exit 0.

Residual issue:
- Harness lane is enabled and fail-open. Systemd drop-in `~/.config/systemd/user/hyperpipe-openui.service.d/override.conf` sets `OPENUI_ENABLE_HARNESS=1`. `/proc/2348859/environ` has `OPENUI_ENABLE_HARNESS` set and does not have `OPENUI_LANE_TOKEN`. `src/routes/api/chat/+server.ts:407-413` logs the fail-open warning; `:437-440` calls the gate; gate returns `{ok:true}` when the token is unset. `receipts/openui-secure.md:85` states the token is not seated. Any local process can still use the harness lane. Remote tailnet exposure is gone.

## M1 — PostHog telemetry in installed OpenUI bundle

Status: FIXED.

Receipts:
- `hyperpipe-dsh-harness/apps/web/public/openui/openui-bundle.min.js`: 1,972,903 B, Dec 11 03:42; `grep -c 'phc_'` = 0; `grep -c 'cloudfront.net'` = 0.
- Same file in `apps/web/dist/openui/` and `openui-standalone/examples/app-frameworks/svelte/dist-openui-bundle/`: 0 hits for both patterns.
- Harness commit `f8449542` contains the bundle; `git status` is clean for the bundle files.

Residual issue:
- Upstream `lang-core` dependency source still carries the key and host. A future bundle rebuild must keep `stripTelemetry()`. Inert telemetry scaffolding remains but has an empty key and URL and a disabled enablement stub (`receipts/openui-secure.md`).

## M2 — Repo and release hygiene

Status: PARTIAL.

Receipts:
- Root `git status --short`: ` M plugins/ste-compressor/index.mjs` and untracked `audit-2026-12-14/` (this report). Root `main` is up to date with `origin/main`.
- Harness `git status --short`: ` M .agents/skills/dsh-openui-renderer/SKILL.md`, ` M packages/bundle/web-app/cordis.patch.yml`, `?? packages/bundle/web-app/cordis.patch.yml.bak-runboard-20261212`. Branch `openui-dsh-plugin` is up to date with origin (no ahead/behind).
- OpenUI repo: clean `main...origin/main`.
- Dirty count dropped from 21 files to 3 modified files plus 1 untracked `.bak`.
- `.bak`: 2 new files are outside `backups/`: `plugins/ste-compressor/index.mjs.bak-runboard-20261212` (root `.gitignore` `*.bak*`, ignored) and `hyperpipe-dsh-harness/packages/bundle/web-app/cordis.patch.yml.bak-runboard-20261212` (untracked). 31+ old `.bak` files are under ignored `backups/` (`receipts/app-hygiene.md`).
- Lockfile: last commit touching `pnpm-lock.yaml` is `42bdaba3` (+4/-720). Current check: `cd hyperpipe-dsh-harness && pnpm install --lockfile-only --frozen-lockfile` -> exit 0, `Scope: all 460 workspace projects`, `Already up to date`; `git status --short -- pnpm-lock.yaml` empty. Lockfile matches manifests now.
- CI: `grep -n superagent .github/workflows/hyperpipe-gates.yml` -> no matches, exit 1. `packages/hyperpipe/` contains `codemode`, `sandbox`, `tool-binaries`.
- New packages/files are tracked: `git ls-files` includes `packages/web/web-search-brave/*`, `packages/client/ui-settings-brave-search/*`, `packages/web/tool-web/src/extract.ts`, `packages/bundle/web-app/presets/ste.patch.yml`, `.agents/skills/vault-memory/SKILL.md`.
- Tests/coverage: `packages/client/ui-artifacts` has 0 test files (`find ... -name '*test*' -o -name '*spec*'` empty). Shim has 2 test files (`shim-lib.test.mjs`, `sync-model-capabilities.test.mjs`), no HTTP-layer tests. OpenUI svelte has 1 test file (`tests/laneAuth.test.mjs`, 15 tests). Svelte app still has both `package-lock.json` and `pnpm-lock.yaml`.

Residual issues:
- 3 modified files and 1 untracked `.bak` are uncommitted (STE-lite tuning and skill/config edits from 2026-12-12/14).
- Test gaps remain: `ui-artifacts` 0 tests, shim HTTP layer untested, OpenUI mostly untested.
- Duplicate lockfiles remain in `openui-standalone/examples/app-frameworks/svelte/`.
- Historical `42bdaba3` lockfile deletion remains in git history, but current lockfile passes the frozen check.

## M3 — Shim inbound auth and HTTP test coverage

Status: PARTIAL.

Receipts:
- Commit `4f0277f` (root): `shim-lib.mjs:339-352` `bearerAuthorized` (sha256 + `timingSafeEqual`); `shim.mjs:84-85` reads `OPENCODE_API_KEY`; `:510-512` gates POST with 401; GET discovery and OPTIONS stay Host-only.
- `opencode-shim/.env` has `OPENCODE_API_KEY` (key name observed; value not printed). Drop-in `envfile.conf` loads it.
- Tests: `cd opencode-shim && node --test *.test.mjs` -> 24 tests, 24 pass, 0 fail, exit 0.
- Live state: `systemctl --user is-active hyperpipe-opencode-shim.service` -> `inactive`. Unit is `inactive (dead) (Result: exit-code)` since 2026-12-14 20:11:23. `hyperpipe-opencode.service` is `failed` (exit 1, port 4096 in use). `ss -ltnp` shows `127.0.0.1:3460` held by pid 1414785 (`node shim.mjs`, started 2026-12-14 02:06:51, parent systemd).
- `/proc/1414785/environ` has 0 entries matching `^OPENCODE_API_KEY=`.
- Live probe: `curl -s -o /tmp/probe.out -w '%{http_code}' -X POST http://127.0.0.1:3460/v1/chat/completions -H 'Content-Type: application/json' -d '{}'` -> `http=400`, body `messages must be an array of chat messages`. Auth was not enforced (expected 401).
- `opencode-shim/shim.log` has `auth_rejected` events on 2026-12-12 and many `listen_error` `EADDRINUSE` events from 2026-12-13 to 2026-12-15.

Residual issues:
- The serving shim process is an orphan without `OPENCODE_API_KEY`. Inbound bearer auth is not enforced live. Any local process can still use the lane.
- `hyperpipe-opencode.service` and `hyperpipe-opencode-shim.service` are failed/inactive; systemd cannot restart the shim until the orphan frees ports 4096/3460.
- No HTTP-layer/session/streaming tests exist.

## M4 — `web_fetch` truncation signal

Status: FIXED.

Receipts:
- Harness commit `6a096ee5` (HEAD, up to date with origin): `packages/web/tool-web/src/fetch.ts:245-273` `renderBody` sets `sourceTruncated = content.length !== body.content.length` and returns it on the extraction path; `:348` combines `result.truncated || rendered.sourceTruncated`.
- New `packages/web/tool-web/tests/render-body.spec.ts` has 3 tests.
- `cd hyperpipe-dsh-harness && ./node_modules/.bin/vitest run packages/web/tool-web` -> 5 test files passed, 129 tests passed, 129/129, exit 0.
- Built `packages/web/tool-web/lib/index.js` (42,292 B, Dec 11 07:27) has 0 matches for `sourceTruncated: false`; `hyperpipe-dsh-web` started 2026-12-14 20:11:05 after the build.

Residual issue: NONE. Live `web_fetch` truncation was not probed through the chat API.

## L1 — Broken desktop launcher

Status: FIXED.

Receipts:
- `Hyperpipe-DSH.desktop:4` `Exec=/home/celos/Desktop/hyperpipe-dsh-app/start-app.sh`.
- `/home/celos/Desktop/hyperpipe-dsh-app/start-app.sh` exists, mode 0700, 631 B. `bash -n start-app.sh` -> exit 0.
- Commit `e482ddf` includes `start-app.sh`.

Residual issue: Launcher was not executed (it starts services). `hyperpipe-opencode` is currently failed, so a click would attempt a start.

## L2 — Stale docs

Status: PARTIAL.

Receipts:
- `plugins/ste-compressor/README.md` no longer describes an active 0.8B HTTP helper. It describes the rules engine.
- `ste-converter/README.md:3,36` describes the helper as stopped historical context.
- `ste/FINAL-REPORT-2026-12-10.md` is unchanged (mtime Dec 10 15:16; model-era content at lines 3, 5, 13-19).
- `plugins/ste-compressor/README.md:3` says default `thresholdChars` 4000, but `index.mjs:30` and live config use 12000. README says `maxFacts` default 24; code default is 48 (`:37`). README says `skipTools` includes `read`; code adds `codemode_execute` (`:35`).

Residual issues: Update the historical report or mark it archival. Update README defaults to match the uncommitted 2026-12-12 tuning.

## L3 — Vault permissions, sensitivity, retention

Status: FIXED.

Receipts:
- `stat -c '%a %n'` -> `vault 700`, `vault/INDEX.md 600`, `vault/reference 700`, `vault/sessions 700`, `vault/logs 700`, `vault/logs/ste-originals 700`, `vault/decisions 700`, `vault/people 700`, `vault/projects 700`.
- `find vault -maxdepth 2 -type f -not -path '*/logs/*' -printf '%m %p\n'` -> all 600. Spill files are 600 (`ls -la vault/logs/ste-originals`).
- Retention: `index.mjs:43` `retentionDays: 30`; `:142-156` prunes by mtime; compressor tests include retention enabled/disabled and all pass.

Residual issue: Spilled originals still copy raw tool output with no content secret scan. Protection is 0600/0700 files plus 30-day retention.

## L4 — Multi-line YAML secret masking

Status: FIXED.

Receipts:
- `tools/mask-secret.mjs` (238 lines), `tools/mask-secret.test.mjs`, `tools/mask-secret.md` exist and are tracked in commit `e482ddf`.
- Tests: `node --test tools/mask-secret.test.mjs` -> 27 tests, 27 pass, 0 fail, exit 0.
- Live stdin probe: `printf 'api_key: firstline\n  secondline\n  thirdline\nother: visible\n' | node tools/mask-secret.mjs -` -> `api_key: "[REDACTED]"` and `other: "[REDACTED]"`, stderr `mask-secret: masked 2 value(s)`.
- `receipts/app-hygiene.md` says no product masker existed before; this is a new procedure tool.

Residual issue: The tool is manual. No product code calls it (`grep` finds only its own files and receipts). Tool output and spilled originals can still contain secrets if an agent does not run the masker first.

## L5 — Second opencode password

Status: PARTIAL.

Receipts:
- `~/.config/opencode/service.json` exists, 0600, 64 B. Parsed JSON has one key `password`, 43 chars (value not printed). This is not the shim/DSH password value (prior audit and HANDOFF say different).
- `grep -a -o -m1 'service\.json'` finds `service.json` in both `/home/celos/Desktop/hyperpipe-dsh-app/.opencode/bin/opencode` and `/home/celos/super-anything/.opencode/bin/opencode`. The consumer is the opencode binary.
- `HANDOFF-2026-12-11.md:27-30,48` lists credential rotation as owner-side and blocked on receipts.

Residual issue: The second password is still present and was not rotated or removed. Owner action is pending.

## L6 — Informational: artifacts root and long-lived credentials

Status: OPEN (info, benign).

Receipts:
- `ls -ld /home/celos/Desktop/hyperpipe-dsh-app/artifacts` -> `No such file or directory`. Profile `~/.dsh/profiles/web/cordis.patch.yml:252-254` points `ui-artifacts` at that path.
- `packages/client/ui-artifacts/src/collect.ts:168` calls `await mkdir(dirname(target), { recursive: true })`; `:9` imports `mkdir`. Directory is created on demand.
- `packages/client/ui-artifacts` has 0 test files.
- `cookieMaxAgeDays: 3650` still at profile `:253-254`. No rotation procedure document found in the app docs.

Residual issue: Info item unchanged. Package tests and rotation documentation are still absent.

---

## Test suite results

All commands ran with `PATH="$HOME/.nvm/versions/node/v22.23.5/bin:$PATH"` (node v22.23.5).

| Suite | Command | Result |
|-------|---------|--------|
| ste-converter | `cd ste-converter && node test.mjs` | 70 passed, 0 failed, exit 0 |
| ste-compressor | `cd plugins/ste-compressor && node test.mjs` | 59 PASS, 0 FAIL, ALL PASS, exit 0 |
| opencode-shim | `cd opencode-shim && node --test *.test.mjs` | 24 tests, 24 pass, 0 fail, exit 0 |
| mask-secret | `node --test tools/mask-secret.test.mjs` | 27 tests, 27 pass, 0 fail, exit 0 |
| OpenUI lane auth | `cd openui-standalone/examples/app-frameworks/svelte && node --experimental-strip-types --test tests/laneAuth.test.mjs` | 15 tests, 15 pass, 0 fail, exit 0 |
| tool-web (M4 relevant) | `cd hyperpipe-dsh-harness && ./node_modules/.bin/vitest run packages/web/tool-web` | 5 files, 129 tests passed, 129/129, exit 0 |
| pnpm lockfile check | `cd hyperpipe-dsh-harness && pnpm install --lockfile-only --frozen-lockfile` | exit 0, `Already up to date`, no lockfile diff |

Not run:
- `ui` vitest: no `ui/` directory exists at the app root (`ls -d ui` -> no such file). No `ui` suite applies here.
- Full harness vitest suite, full OpenUI build, live `web_fetch` probe, service restarts. All were out of scope or not read-only.

## Git state summary

- Root repo `/home/celos/Desktop/hyperpipe-dsh-app` (`main`, up to date with origin):
  - `M plugins/ste-compressor/index.mjs` (uncommitted 2026-12-12 STE-lite tuning)
  - `?? audit-2026-12-14/` (this report)
  - Latest commits: `e482ddf` (L1/L4/reports), `4f0277f` (M3 code), `61b06c2` (H1 accuracy), `f088372` (initial app version).
- Harness repo `hyperpipe-dsh-harness` (`openui-dsh-plugin`, up to date with origin):
  - `M .agents/skills/dsh-openui-renderer/SKILL.md`
  - `M packages/bundle/web-app/cordis.patch.yml` (STE-lite config)
  - `?? packages/bundle/web-app/cordis.patch.yml.bak-runboard-20261212`
  - Latest commits: `6a096ee5` (M4), `9b2f08ca`, `715d7abc`, `f8449542` (M1 bundle included).
- OpenUI repo `openui-standalone` (`main`, clean, up to date with origin): latest `7ded322` (H2 lane gate), `7db8047` (H2 loopback).
- Fixed items are committed except the 2026-12-12 STE-lite tuning and skill/config edits, which are dirty in the working tree.

## Runtime summary

| Service / listener | State |
|-------------------|-------|
| `hyperpipe-dsh-web.service` | active since 2026-12-14 20:11:05; listens `100.87.170.35:3080` |
| `hyperpipe-openui.service` | active; listens `127.0.0.1:5173` (pid 2348859) |
| `hyperpipe-opencode.service` | failed (exit 1, port 4096 in use) |
| `hyperpipe-opencode-shim.service` | inactive (exit-code); port 3460 held by orphan pid 1414785 without `OPENCODE_API_KEY` |
| Orphan `opencode` pid 1414784 / shim pid 1414785 | active listeners on `127.0.0.1:4096` and `127.0.0.1:3460` |

## Not checked

- Did not exercise `start-app.sh` (it starts services).
- Did not probe live `web_fetch` truncation through the chat API.
- Did not run full harness or full web test suites.
- Did not check secret contents or print credential values.
- Did not test the OpenUI harness lane HTTP endpoint directly.
