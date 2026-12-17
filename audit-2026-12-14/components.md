# Hyperpipe DSH app — components audit (read-only)

Date: 2026-12-14
Auditor: audit-components (delegated by lead)
Root: `/home/celos/Desktop/hyperpipe-dsh-app`
Scope: `opencode-shim/`, `plugins/ste-compressor/`, `ste-converter/`, `ste/`, `tools/`, `start-app.sh`, `Hyperpipe-DSH.desktop`, `README.md`, `.gitignore`, tracked secrets, live service wiring.

Result: FAILED

Facts:
- Current uncommitted diff: only `plugins/ste-compressor/index.mjs` (3 lines changed: thresholdChars 4000 -> 12000, skipTools adds `codemode_execute`, maxFacts 24 -> 48). The web profile has the same values (`hyperpipe-dsh-harness/packages/bundle/web-app/cordis.patch.yml:692-698`).
- Component tests (node v22.23.5):
  | Component | Command | Result |
  |---|---|---|
  | ste-converter | `node test.mjs` in `ste-converter/` | exit 0; 70 passed, 0 failed |
  | ste-compressor | `node test.mjs` in `plugins/ste-compressor/` | exit 0; 59 PASS checks, 0 FAIL; final line `ALL PASS` |
  | opencode-shim | `node --test opencode-shim/shim-lib.test.mjs opencode-shim/sync-model-capabilities.test.mjs` | exit 0; 24 pass, 0 fail (22 + 2) |
  | mask-secret | `node --test mask-secret.test.mjs` in `tools/` | exit 0; 27 pass, 0 fail |
- `node --check` passed for `opencode-shim/shim.mjs`, `shim-lib.mjs`, `plugins/ste-compressor/index.mjs`, `ste-converter/converter.mjs`, `tools/mask-secret.mjs`. `bash -n` passed for `start-app.sh` and `opencode-shim/start.sh`.
- Tests do not cover: shim HTTP layer (routes, auth gate, body limit, streaming), compressor default threshold 12000/skipTools codemode_execute (test config still 4000/read), converter edge cases in findings F2, `ste/helper-client.mjs`, `ste/accounting-report.mjs`.
- Live service state (verified 2026-12-14):
  - `hyperpipe-opencode.service`: failed, exit 1, journal says port 4096 in use.
  - `hyperpipe-opencode-shim.service`: inactive (dead), result exit-code, dependency failed; logs show `listen_error EADDRINUSE 127.0.0.1:3460`.
  - Ports 3460 and 4096 are owned by `anything-opencode-shim.service` and `anything-opencode.service` (cgroup and cwd `/home/celos/super-anything`); the :3460 process runs `/home/celos/super-anything/opencode-shim/shim.mjs` (sha256 differs from this app's shim).
  - `hyperpipe-dsh-web.service` and `hyperpipe-openui.service` are active; :5173 listens on 127.0.0.1 only; profile `ui-openui-studio` has `disabled: true` (`~/.dsh/profiles/web/cordis.patch.yml:281`).
- Security checks that passed:
  - `.gitignore` ignores `opencode-shim/.env`, `opencode-shim/server-password`, `.opencode/opencode.env`, logs, vault, backups, `*.bak*`. No tracked secret file exists (`git ls-files`; `git check-ignore` returns ignored=YES, tracked=NO). Modes: `.env` 0600, `server-password` 0600, `shim.log` 0600, vault dirs 0700, vault files 0600.
  - The app `server-password` value appears in 0 tracked app files and 0 lines of `opencode-shim/shim.log`.
  - Shim SSRF controls: fixed upstream constant `127.0.0.1:4096`; images only `data:image/` URIs (no remote/file URLs); model IDs checked against catalog; Host header must be loopback with port; JSON content type required; body cap 24 MiB (`shim.mjs:42-59,159-171,348-353,503-506`).
  - OpenUI harness lane env is set by unit drop-in (`OPENUI_ENABLE_HARNESS=1`) and binds loopback only.
- Note: several large bash outputs in this audit were compressed by the live ste-compressor and created spill files under `vault/logs/ste-originals/` (normal plugin behavior; no source file was edited).

Cause: residual fact alteration in ste-compressor/ste-converter (whole-text numeral conversion before protection; heuristic prose conversion), live port collision between `hyperpipe-*` and `anything-opencode-*` units plus missing `OPENCODE_API_KEY` in the live shim, launcher fragility under failed units, and stale documentation.

Not checked:
- No service start/stop/restart, no credential change, no git commit/stash; only this report file was written.
- No authenticated POST with the real key (quota); no live streaming/image path test.
- `super-anything` shim source is outside scope; only process identity, env presence, cwd, and port were checked.
- No browser/UI test; no secret rotation; no full YAML parser conformance test beyond mask-secret tests.

---

## Findings

### F1 — High — STE compressor still corrupts code, YAML, paths, and numbers
**Receipt:** `plugins/ste-compressor/index.mjs:197` (`const converted = wordsToNumerals(text)`), `ste-converter/converter.mjs:32-44`; accepted-replacement path `plugins/ste-compressor/index.mjs:218-249`; spill only at `:242-245`; live config `hyperpipe-dsh-harness/packages/bundle/web-app/cordis.patch.yml:692-698`.

**Problem:** `compressTextDetailed()` applies `wordsToNumerals()` to the entire raw tool result before `summarize()` runs protection, structured-line checks, or fence preservation. English number words inside fenced code, YAML values, paths, and CLI flags become digits. The guards (`inventedNumbers`, `numbersPreserved`) compare against the already-converted text, so they pass. Reproduced with a temp spill dir:
- Input fenced line `const one = 1; const two = 2;` -> output `const 1 = 1; const 2 = 2;`.
- Input path `/home/one/two/project.one` -> output `/home/1/2/project.1`.
- Input fenced YAML `replicas: one` / `mode: two` -> output `replicas: 1` / `mode: 2`.
- Input prose `--one` and `--two` -> output `--1` and `--2`.
- The corrupted summary is accepted and replaces the tool result in history. The original exists only in the spill file.

**Impact:** Tool output shown to the model contains altered identifiers, paths, numbers, and code. The accuracy contract (`README.md` of the plugin; `converter.mjs:7-19`) is violated for structured and fenced content. This is a residual H1 (High) defect; line 197 also exists in HEAD, so it is not caused by the uncommitted diff.

---

### F2 — Medium — ste-converter still alters command lines, identifiers, and case
**Receipt:** `ste-converter/converter.mjs:32-44` (number words in prose), `:131-145` (word substitution/title-case), `:166-175` (sentence split), `:202-220` (sentence capitalization), `:271-350` (`summarize`), `:327` (digit-masked prose shape). Reproduced with `node --input-type=module` probes:
- `node test.mjs` -> `Node test.mjs.`
- `git status` -> `Git state.`
- `DELETE FROM users WHERE id=5` -> `Remove FROM users WHERE id=5.`
- `Call Function now and run Execute.` -> `Call Work now and run Run.`
- `run the script with --one and --two flags` -> `Run the script with --1 and --2 flags.`
- `version 1.2.3 works, see foo.bar_baz.` -> `Version 1.2.3 works, see foo.\nbar_baz.` (dotted identifier split).
- `owner email support@example.com works` and `/home/celos/project/one.` stayed correct.

**Problem:** Lines that the structured-line detector does not classify (short commands, SQL without semicolon, prose with PascalCase identifiers, dotted identifiers whose last segment contains `_`, flags like `--one`) go through prose rewrite: sentence-initial capitalization changes command names, word substitution renames identifiers/segments, `wordsToNumerals` changes flags, and the protection regex splits `foo.bar_baz`.

**Impact:** Summaries and converted prose can contain names, commands, or flags that do not exist. The tests (70/70) cover IPs, paths, hyphen/underscore IDs, fences, and case variants, but not these shapes. This is residual H1 (Medium).

---

### F3 — High — Live shim/opencode lane is another app's process; M3 auth gate is not enforced live
**Receipt:** `opencode-shim/shim.mjs:84-85` (auth unconfigured log, fail-open), `:510-513` (POST gate); `~/.config/systemd/user/hyperpipe-opencode.service` and `hyperpipe-opencode-shim.service`; journal for both units (port 4096/3460 in use); `/proc/1414785/cgroup` = `anything-opencode-shim.service`, cwd `/home/celos/super-anything/opencode-shim`, env has no `OPENCODE_API_KEY`; profile provider `baseURL: http://127.0.0.1:3460/v1` (`~/.dsh/profiles/web/cordis.patch.yml:112`); live probe: no-auth POST `/v1/chat/completions` -> HTTP 400 (not 401), `GET /health` -> 200 with upstream_ok true.

**Problem:** `hyperpipe-opencode` and `hyperpipe-opencode-shim` cannot bind their configured ports because enabled `anything-opencode` and `anything-opencode-shim` units already own 4096 and 3460. The Hyperpipe profile therefore speaks to the super-anything shim (different file hash), whose process environment has no `OPENCODE_API_KEY`. The app's `.env` key (0600, equals the DSH credentials key, boolean check true) is not loaded into that process. The Hyperpipe shim's M3 bearer enforcement is not active in the live lane.

**Impact:** Any local process can use the OpenCode quota without a bearer token. Code and security fixes in this app's shim are not live. Service restarts fail with EADDRINUSE. Host binding is loopback only and the Host check blocks DNS rebinding, so remote exposure is limited (same reasoning as prior M3 Medium); severity is High for deployment/security correctness because the intended control is absent and the wrong service serves the GUI lane.

---

### F4 — Medium — M3 remains fail-open by configuration and has no HTTP-layer tests
**Receipt:** `opencode-shim/shim.mjs:84-85,510-513`; `~/.config/systemd/user/hyperpipe-opencode-shim.service.d/envfile.conf` uses `EnvironmentFile=-...` (optional dash); duplicate key in `opencode-shim/.env` and `~/.dsh/.credentials.yaml` (boolean equality verified); tests `opencode-shim/shim-lib.test.mjs` (22) and `sync-model-capabilities.test.mjs` (2); no HTTP handler test file exists.

**Problem:** If `OPENCODE_API_KEY` is absent (as in the live process), the shim logs once and accepts all POSTs. Failure to load the optional env file silently removes auth. The same key exists in two files, so rotation must update both. The HTTP layer (routing, 401 behavior, body limit 24 MiB, streaming, error mapping, logging) is still untested; only pure helpers have tests.

**Impact:** A missing env line or wrong service unit silently reopens the local quota hole; HTTP regressions are not caught by tests. Prior M3 status: code shipped and pure-helper tests pass, but enforcement is not active live; requirement remains open.

---

### F5 — Medium — Desktop launcher fails when a service cannot start
**Receipt:** `start-app.sh:5` (`set -euo pipefail`), `:7-10` (starts `hyperpipe-opencode` first), `:13-16` (wait loop), `:18` (`xdg-open`); `Hyperpipe-DSH.desktop:4`; live unit state above (opencode failed, shim inactive/failed); observed `systemctl` journal: `Failed to start hyperpipe-opencode.service` and dependency failure for shim.

**Problem:** The script has no `systemctl --user reset-failed`, no port/orphan check, and no `--no-block` or failure handling. `systemctl --user start hyperpipe-opencode` exits non-zero under `set -e` when the unit fails (currently port 4096 is owned by anything-opencode), so the loop stops before starting or checking the web app. The readiness loop also ignores failure: after 30 tries it runs `xdg-open` with no error exit, and `curl` has no timeout.

**Impact:** Clicking the desktop icon cannot recover the app in the current state and hides the failed units. L1 status: `start-app.sh` now exists (0700), `bash -n` passes, and the desktop `Exec` path exists and is executable, but the launcher is broken against the current service/port state.

---

### F6 — Low — Stale docs and tests for ste-compressor defaults and helper era
**Receipt:** `plugins/ste-compressor/README.md:3` (`default 4000`), `:25` (fail-open list says only `read`), `:32-33` (`maxFacts ... default 24`); actual defaults `plugins/ste-compressor/index.mjs:30,35,37` (12000, `['read','codemode_execute']`, 48); profile `cordis.patch.yml:696-698` (12000/48); test config `plugins/ste-compressor/test.mjs:13-14` still 4000/read; `ste/FINAL-REPORT-2026-12-10.md:3-8` describes `helper-0.8b` on :8090; `ste/helper-prompt-v3.1.md:17-31` and `ste/helper-prompt-v3.md` describe model jobs QUERY/PICK/DRAFT while `ste/helper-client.mjs:12-14` returns `NONE` for them.

**Problem:** Docs and tests drift from the current defaults and from the deterministic rules client. The uncommitted default change has no test update. Root `README.md:3` says every component is versioned, but `plugins/ste-compressor/index.mjs` has uncommitted changes.

**Impact:** Operators and future audits read wrong defaults and expect a removed model helper. Tests pass while not exercising the live threshold/skipTools values. L2 status: still stale (partial fix only).

---

### F7 — Low — Retention and spill path residual risks (L3)
**Receipt:** `plugins/ste-compressor/index.mjs:131-140` (spill filename `...-${meta.toolName ?? 'tool'}.txt`), `:137` (prune only after successful spill), `:145-156` (prune `retentionDays`, `.txt` only), `:159-179` (vault notes never pruned). Verified: vault 700, `.txt` spills 600, accounting 600, vault notes 600; 459 spill files present; 0 files older than 30 days on 2026-12-14.

**Problem:** Permissions and retention are implemented and tested, but pruning runs only when a new spill succeeds and there is no timer. If compression stops, old raw tool outputs remain forever. Vault session notes are permanent by design. The spill filename inserts `meta.toolName` without sanitizing separators, and two spills in the same millisecond for the same tool would overwrite each other (timestamp has ms resolution; `writeFileSync` default truncates).

**Impact:** Low: raw tool output can outlive the stated 30-day window when compression is idle; tool names are harness-controlled, so path traversal is unlikely. L3 status: fixed for permissions and retention mechanism; residual operational risk remains.

---

### F8 — Low — L5 open and partial secret material in tracked audit report
**Receipt:** `~/.config/opencode/service.json` exists, mode 0600; contains key `password`; boolean compare shows it differs from the app `server-password`; consumer identified as the opencode binary per `FIXES-2026-12-11.md:57-58`. `AUDIT-REPORT-2026-12-11.md:94` contains a 6-hex-character prefix and length of the opencode password (value not repeated here). Duplicate `OPENCODE_API_KEY` in `opencode-shim/.env` and `~/.dsh/.credentials.yaml` confirmed (boolean compare true).

**Problem:** The second password remains in `~/.config/opencode/service.json`; rotation/removal is an owner action. The tracked audit report includes a short prefix and length of the password, which is partial secret material in git. The shim key is duplicated in two files both ignored/0600.

**Impact:** Low direct risk (prefix only, file 0600, local). Tracked partial secret material should be redacted; rotation must update both key locations. L5 status: open (consumer identified, no rotation).

---

### F9 — Low — Shim logging and code hardening items
**Receipt:** `opencode-shim/shim.mjs:285-293` (logs `tools_received.json` up to 8000 chars to shim.log and stdout/journal), `:385` (returns upstream text slice to client), `:553-555` (duplicate `id` property in `/v1/capabilities` object), `:568` (returns raw exception message to client), `:201-213` (on >24 MiB: reject then `req.pause()`, no drain/destroy).

**Problem:** Tool definitions from callers (which may include sensitive defaults/examples) are written to logs; log files are 0600 and bound locally, so exposure is limited. Duplicate `id` is a harmless code defect. Oversize request path leaves the request stream paused rather than destroyed; the response is sent but connection cleanup depends on client/Node behavior. `req.on('error')` / outer catch could return internal messages.

**Impact:** Low: local log contains caller tool schema details; minor hardening items. No password is logged (verified 0 occurrences of server-password in shim.log).

---

## Prior findings status

| Prior | Status | Evidence |
|---|---|---|
| H1 | PARTIAL / NOT CLOSED | v3 core present; converter tests 70/70, compressor ALL PASS (59 checks). Residual F1 (High) corrupts fenced/structured content via `wordsToNumerals` before protection; F2 (Medium) alters commands/identifiers/case/flags; detached Numbers/Paths and digit-masked prose collapse remain (`converter.mjs:327`, `index.mjs:221-240`). |
| M3 | CODE PRESENT / NOT ACTIVE LIVE | `shim-lib.mjs:346-352` and `shim.mjs:510-513` present; 24/24 tests pass; `.env` 0600 key equals credentials (boolean). Live :3460 is super-anything shim without `OPENCODE_API_KEY`; no-auth POST returns 400; Hyperpipe shim unit inactive/failed (F3, F4). HTTP layer untested. |
| L1 | PARTIAL / BROKEN NOW | `start-app.sh` exists (0700), syntax OK, desktop Exec resolves; `set -e` aborts on failed `hyperpipe-opencode`, no reset-failed/readiness failure handling (F5). |
| L2 | STILL STALE | Compressor README defaults 4000/24/read vs live 12000/48/codemode_execute; FINAL-REPORT and helper prompts describe removed 0.8B helper; tests keep old config (F6). |
| L3 | FIXED WITH RESIDUAL | Vault dirs 700, files 600 verified; retention default 30 implemented and tested; pruning only on successful spill, no timer, vault notes permanent; 459 spills, 0 older than 30 days (F7). |
| L4 | FIXED | `tools/mask-secret.mjs` masks whole YAML scalars, fail-closed default; 27/27 tests pass (unit + CLI); documented limits: full-line comments not scanned, `--keys-only` preserves nonmatching values/trailing comments, not a full YAML parser. |
| L5 | OPEN | `~/.config/opencode/service.json` 600 with distinct password; consumer identified (opencode binary); rotation/removal pending; duplicate shim key in `.env` + credentials; partial prefix in tracked audit report line 94 (F8). |

## README claims vs reality

- "Server password ... never committed or logged" (`README.md:14-15`): true for current tracked files and shim.log; caveat: tracked `AUDIT-REPORT-2026-12-11.md:94` has prefix/length.
- "fail-closed spill" (`README.md:10-12`): true; test `spill failure fails closed (null)` and code `index.mjs:242-245`.
- Services list (`README.md:33-36`): `hyperpipe-dsh-web` and `hyperpipe-openui` active; `hyperpipe-openui` loopback :5173 and `OPENUI_ENABLE_HARNESS=1` verified; studio iframe disabled at profile line 281. `hyperpipe-opencode` and `hyperpipe-opencode-shim` are not active (failed/inactive); live lane is super-anything's shim (F3). README does not mention the port conflict.
- "Every app component is versioned here" (`README.md:3`): `plugins/ste-compressor/index.mjs` is modified uncommitted.
