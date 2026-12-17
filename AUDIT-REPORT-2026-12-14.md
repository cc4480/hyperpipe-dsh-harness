# Hyperpipe DSH App — Full Codebase Audit Report

Date: 2026-12-14 (CST) · Auditor: lead DeepSeek Harness agent · Mode: read-only
Scope: `/home/celos/Desktop/hyperpipe-dsh-app` and its nested checkout `/home/celos/Desktop/hyperpipe-dsh-app/hyperpipe-dsh-harness`, live web profile `~/.dsh/profiles/web/cordis.patch.yml`, systemd user units, listening sockets, file modes, and git state. Prior findings from `AUDIT-REPORT-2026-12-11.md` were re-verified.

Method: Four read-only workers (`audit-harness`, `audit-components`, `audit-deploy`, `audit-prior`) wrote detailed reports to `audit-2026-12-14/`. The lead re-verified every decisive claim against source, process table, sockets, and tests. All worker reports carried receipts.

Worker evidence files:
- `audit-2026-12-14/harness.md`
- `audit-2026-12-14/components.md`
- `audit-2026-12-14/deploy.md`
- `audit-2026-12-14/prior-findings.md`

---

## 1. Executive summary

| # | Severity | Finding | Status vs 2026-12-11 |
|---|----------|---------|----------------------|
| N1 | High | STE compressor corrupts code, YAML, paths, and numbers before protection. `const one = 2` → `const 1 = 2`; `/home/one/two` → `/home/1/2`. | H1 residual, regressed/not closed |
| N2 | High | Current harness branch is diverged from local `main` (23 commits missing, 4 unmerged), including OpenUI iframe sandbox and tool-binaries egress fixes. Live source, built `lib`, and `main` disagree. | New |
| N3 | Medium | App systemd units do not run the live OpenCode lane. Ports 4096/3460 are held by `super-anything` processes. The live shim has no `OPENCODE_API_KEY`, so the M3 bearer gate is fail-open. | M3 residual |
| N4 | Medium | OpenUI harness lane is enabled (`OPENUI_ENABLE_HARNESS=1`) with `OPENUI_LANE_TOKEN` unset; auth gate fails open. Loopback only. | H2 residual |
| N5 | Medium | Systemd unit hardening is absent (`NoNewPrivileges=no`, `ProtectSystem=no`, `ProtectHome=no`). OpenUI unit has `UMask=0002`. | New |
| N6 | Medium | `dsh-deepai-token.service` fails (exit 3, needs root); timer retries every 5 min. | New |
| N7 | Medium | `start-app.sh` aborts under `set -e` when `hyperpipe-opencode` fails; no `reset-failed` or readiness failure path. | L1 residual |
| N8 | Low | `ste-converter.convert` still alters commands/identifiers/case and indented code: `ste/FINAL-REPORT.md` → `Ste/FINAL-REPORT.md.`; `    x = 1` → `X = 1.`. | H1 residual |
| N9 | Low | Docs stale: compressor README says 4000/24; live is 12000/48. `FINAL-REPORT-2026-12-10.md` and helper prompts describe the removed 0.8B helper. | L2 residual |
| N10 | Low | Second opencode password still in `~/.config/opencode/service.json`; a partial prefix appears in a tracked audit report (line 94). | L5 residual |
| N11 | Low | Two log files are mode 0664 under `hyperpipe-openui` (`UMask=0002`). | New |
| N12 | Info | `ui-artifacts` package has no tests; `artifacts` root dir absent. | L6 open |
| N13 | Info | All 4 app units are disabled at boot; `systemctl --user` shows failed/inactive while another project's units serve the ports. | New |

Fixed since 2026-12-11: M1 (OpenUI bundle telemetry removed), M4 (`web_fetch` truncation propagation), L3 (vault 700/600, 30-day retention), L4 (`mask-secret` multi-line YAML, 27/27 tests), L1 script exists (but has N7).

---

## 2. High-severity findings

### N1 — STE compressor corrupts code, YAML, paths, and numbers before protection

Where:
- `plugins/ste-compressor/index.mjs:197` calls `wordsToNumerals(text)` on the raw text before any protection.
- `plugins/ste-compressor/index.mjs:48` defines `wordsToNumerals` in the compressor.
- `ste-converter/converter.mjs:31` has a second `wordsToNumerals` used by `convert`.
- Live config: `plugins/ste-compressor/index.mjs:30` (`thresholdChars: 12000`), `:35` (`skipTools: ['read', 'codemode_execute']`). Loaded from `hyperpipe-dsh-harness/packages/bundle/web-app/cordis.patch.yml:691-698`.

Reproduction (lead run):
```
wordsToNumerals('const one = 2\n/home/one/two\n')
=> "const 1 = 2\n/home/1/2\n"
```

Impact: Any tool result over 12000 chars (bash, grep, glob, pc_read_file, pc_search_files, web_fetch) can have identifiers, file names, paths, and code mutated before the model sees it. The model cannot trust its own tool output. Recovery requires reading the spilled original in `vault/logs/ste-originals/`. This directly breaks audit and coding work; it was observed live during this audit (13,612-char bash result replaced by a summary with `+120 lines dropped`).

Cause: `wordsToNumerals` runs unconditionally on raw text; number-word conversion is not limited to prose. This is a regression/residual of the H1 fixes.

### N2 — Harness branch divergence loses security fixes

Receipts:
- `git branch -v`: `main` = `ee581b40`; current branch `openui-dsh-plugin` = `6a096ee5`.
- `git rev-list --count HEAD..main` = 23; `main..HEAD` = 4; merge-base = `c1faf73e`.
- `main` includes `0782842e` (OpenUI iframe sandbox via `apps/web/public/openui/frame.html`) and tool-binaries egress fixes (`8b1437a2`, `47d4c16a`). The current branch does not have `frame.html`; `packages/client/ui-chat/lib/client.js` has 0 matches for `frame.html` / `allow-scripts`.
- `packages/hyperpipe/tool-binaries/src/` lacks `egress.ts` / `egress-relay.ts` present on `main`; stale `lib/types/egress.d.ts` remains.
- `packages/client/ui-artifacts/src/collect.ts` lacks symlink/realpath checks present on `main`.

Impact: A rebuild from the current branch drops fixes already written on `main`; source, built `lib`, and the other branch disagree. The current branch's 4 commits (web_fetch M4, Brave search, stable launch token, STE v3 wiring) are not on `main` either.

---

## 3. Medium-severity findings

### N3 — Live OpenCode lane is another project's process; M3 bearer gate not active

Receipts:
- `systemctl --user is-active hyperpipe-opencode` → `failed`; `hyperpipe-opencode-shim` → `inactive`. Journal: port 4096 in use / `EADDRINUSE` 3460.
- `ss -ltnp`: `127.0.0.1:4096` pid 1414784; `127.0.0.1:3460` pid 1414785.
- `/proc/1414784/cwd` → `/home/celos/super-anything/.opencode`; `/proc/1414785/cwd` → `/home/celos/super-anything/opencode-shim`; cgroups `anything-opencode.service` / `anything-opencode-shim.service`.
- `/proc/1414785/environ` has 0 `OPENCODE_API_KEY` entries. No-auth POST to `:3460` returns HTTP 400 (auth passed), not 401.
- `opencode-shim/shim.mjs:510` enforces bearer only when `INBOUND_KEY` is set (fail-open). App unit drop-in `envfile.conf` loads `.env`, but the live process does not read it.
- Live shim log is mode 0664 under dir 0775 (`/home/celos/super-anything/opencode-shim/shim.log`), and records `inbound_auth_unconfigured`.

Impact: Any local process can use the OpenCode lane and its quota. The app's own unit and key are not live. Starting the app units fails with address-in-use.

### N4 — OpenUI harness lane fails open

- `~/.config/systemd/user/hyperpipe-openui.service.d/override.conf:4` sets `OPENUI_ENABLE_HARNESS=1`.
- `openui-standalone/examples/app-frameworks/svelte/src/routes/api/chat/+server.ts:409-411` warns `OPENUI_LANE_TOKEN` is unset; `:428` checks the enable flag; `:439` calls `harnessTokenGate`.
- No unit or env file sets `OPENUI_LANE_TOKEN` (0 grep matches).
- `openui-standalone` binds `127.0.0.1:5173` only; `curl` to `/` returns 200 with no auth.

Impact: Any local process can spawn DSH agent sessions through the OpenUI lane. No tailnet exposure (H2 network fix holds).

### N5 — Unit hardening absent

`systemctl --user show` for the 5 units reports `NoNewPrivileges=no`, `ProtectSystem=no`, `ProtectHome=no`, `PrivateTmp=no`, `ProtectKernelTunables=no`, `RestrictNamespaces=no`, `RestrictSUIDSGID=no`, `LockPersonality=no`, `MemoryDenyWriteExecute=no`. `UMask=0077` on dsh-web/opencode/opencode-shim/log-rotate; `UMask=0002` on openui.

Impact: A compromised web or UI process has full user read/write access to all user files and credentials.

### N6 — DeepAI token refresh unit fails

`systemctl --user is-active dsh-deepai-token.timer` → `active` (every 5 min). `dsh-deepai-token.service` → `failed`, exit 3: `dsh-deepai-token-refresh: needs root to read the app's memory and passwordless sudo is unavailable`. Affects only the DeepAI lane.

### N7 — Launcher aborts when a unit fails

`start-app.sh` uses `set -e`. Under current state, `hyperpipe-opencode` fails and the script exits before readiness checks/open. No `systemctl --user reset-failed`, no report of which unit failed.

---

## 4. Low and informational findings

- **N8 (convert accuracy):** `node -e` check: `convert('ste/FINAL-REPORT.md')` → `"Ste/FINAL-REPORT.md."`; `convert('    x = 1')` → `"X = 1."`. Case and indentation are changed. Prose dedup still digit-masks (`converter.mjs:327` area); `Numbers:`/`Paths:` lists are appended out of context; guard skip remains at `index.mjs:240`.
- **N9 (docs):** compressor README defaults stale (4000/24 vs 12000/48); `FINAL-REPORT-2026-12-10.md` and helper prompts describe the removed 0.8B helper.
- **N10 (second password):** `~/.config/opencode/service.json` exists (600), password length 43, distinct from shim password; consumer is opencode binary; not rotated. A partial prefix appears in tracked `AUDIT-REPORT-2026-12-11.md:94`.
- **N11 (log modes):** `logs/post-restart-verify.log` and `logs/post-restart-fix-verify.log` are 0664; `logs/rotate.sh` 0755. `logs/` dir is 700, so exposure is limited to group `celos`.
- **N12 (info):** `packages/client/ui-artifacts` has no tests found; `/home/celos/Desktop/hyperpipe-dsh-app/artifacts` absent.
- **N13 (info):** All 4 app units (`hyperpipe-*`) are disabled at boot. The running processes were started under `anything-opencode*` units.

---

## 5. Prior findings status (re-verified)

| ID | Status | Receipt / residual |
|----|--------|--------------------|
| H1 | PARTIAL / NOT CLOSED | v3 core committed (`61b06c2`); converter 70/70, compressor 59/59. Residual N1 (High) and N8 (Low). |
| H2 | PARTIAL | `127.0.0.1:5173` only; profile studio disabled. Residual N4 fail-open lane. |
| M1 | FIXED | Installed OpenUI bundle: 0 `phc_`, 0 `cloudfront.net`; hash matches rebuilt telemetry-stripped bundle. Old cache copy still has `posthog=2` (not served). |
| M2 | PARTIAL | App root: 1 modified file (`plugins/ste-compressor/index.mjs`). Harness: 2 modified + 1 untracked `.bak`; 41 `.bak` files in ignored `backups/`; lockfile passes frozen check; CI superagent ref 0. Branch divergence N2. |
| M3 | CODE PRESENT / NOT ACTIVE | `shim-lib.mjs:346-352`, `shim.mjs:510-513`; 24/24 tests. Live lane N3. No HTTP-layer tests. |
| M4 | FIXED | Commit `6a096ee5`; tool-web vitest 129/129; built lib has 0 `sourceTruncated: false`. |
| L1 | PARTIAL | `start-app.sh` exists (0700), `bash -n` clean; N7 abort bug. |
| L2 | PARTIAL | See N9. |
| L3 | FIXED WITH RESIDUAL | Vault 700/600; 456 originals all 600; 30-day retention on spill only (no timer); vault notes permanent; 4 originals match generic secret regex (unconfirmed). |
| L4 | FIXED | `tools/mask-secret.mjs`, 27/27 tests; documented limits (full-line comments not scanned, `--keys-only` behavior). |
| L5 | OPEN | See N10. |
| L6 | OPEN / INFO | See N12. |

---

## 6. Test results (read-only runs)

| Suite | Result |
|-------|--------|
| `ste-converter` | 70 pass, 0 fail |
| `plugins/ste-compressor` | 59 pass, 0 fail |
| `opencode-shim` | 24 pass, 0 fail |
| `tools/mask-secret` | 27 pass, 0 fail |
| harness `tool-web` | 129 pass, 0 fail |
| openui lane tests | 15 pass, 0 fail |

---

## 7. Exposure and secrets summary

- `100.87.170.35:3080` — DSH web, token-gated (401 without token), plain HTTP on tailnet. Launch token not found in journal (literal `<redacted>`).
- Loopback only: `127.0.0.1:5173` (openui), `:4096` (opencode), `:3460` (shim), `:3461-3469` (next-server instances), `:3456`, `:3457`.
- Secret files are 0600: `opencode-shim/.env`, `opencode-shim/server-password`, `.opencode/opencode.env`, `~/.dsh/launch-token`, `~/.dsh/.credentials.yaml`, `~/.config/opencode/service.json`, `ui/.env.local`, `vault/logs/ste-accounting.jsonl`.
- No live secret was found in tracked files. `.env` and `server-password` are ignored.
- `logs/` secret scan: 4 originals match a generic secret regex; not confirmed as credentials; contents not printed.

---

## 8. Recommended priority

1. **N1/N8:** Stop `wordsToNumerals` from running on protected/structured lines; skip compression for code, grep, and diff results; add regression tests for `const one = 2`, `/home/one/two`, `ste/FINAL-REPORT.md`, indented Python. Until fixed, consider disabling the compressor or raising the threshold further.
2. **N3:** Stop/disable the `anything-opencode*` units (or repoint the app to them), start `hyperpipe-opencode` and `hyperpipe-opencode-shim`, seat `OPENCODE_API_KEY`, verify no-auth POST → 401 and authorized POST → 200.
3. **N2:** Reconcile `main` and `openui-dsh-plugin` (merge/rebase), rebuild web artifacts, verify `frame.html` and egress checks are live.
4. **N4:** Set `OPENUI_LANE_TOKEN` or disable `OPENUI_ENABLE_HARNESS`.
5. **N5/N6/N7/N11:** Add unit hardening, fix token refresh privilege, fix `start-app.sh` error path and `UMask`.

---

## 9. Not checked

- LAN hosts beyond `ss`; non-app docker port 3000.
- Contents of the 4 regex-matching `ste-originals` files.
- Runtime XSS/exploit test of the direct OpenUI mount.
- `node_modules` integrity; full harness test suite (only tool-web and openui lane tests run).
- Real-key POST against the live shim.
- Service restarts and any code fixes (audit was read-only).
