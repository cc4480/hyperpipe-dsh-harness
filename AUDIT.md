# Codebase Audit — super-anything

> **Follow-up (2026-12-10, later):** remediation commit `3388c1b` verified + new code audited in [AUDIT-FOLLOWUP.md](AUDIT-FOLLOWUP.md) — scorecard per finding, 4 High residuals (owner rotation/purge still pending; chat/superagent/autonomy unguarded; XFF-spoofable loopback guard; harness-proxy framing), and claim-vs-reality deltas.
>
> **Pass 3 (2026-12-10, HEAD `40da343`):** full re-audit in [AUDIT-PASS3.md](AUDIT-PASS3.md) — 3 new Highs (code-mode `vm` sandbox escapable → host RCE; unauthenticated harness inspector on `127.0.0.1:9230` with `Runtime.evaluate` (disabled same day); credential history now pushed to GitHub), N1–N13 all still open.

Date: 2026-12-10 · Tree: `tree-18afa94992f02ee9` · Scope: full workspace (read-only audit)
Method: inventory + 4 parallel sub-audits (security, ui/, Python/bridge, ops/deploy) + lead-owned harness/deps checks. Secret values redacted throughout.

## Executive summary

`super-anything` is a capability gateway (650-tool claim; generated map says 655 entries / 16 apps) wrapping 16 apps behind a code-mode MCP gateway, plus a Next.js/Electron studio UI, a locally-rebased DeepSeek Harness fork, and a Python desktop bridge. The *own* code is often well-built (hardened Electron shell, строгий TS, 427 pc-agent Python tests, upstream harness with full CI), but the repository hygiene around it is the risk: **live credentials are committed to git history**, powerful APIs rely solely on network position, and ~24 GB of disk holds mostly duplicates of the same harness while the updater that mutates it is itself untracked and unverified.

Verdict: **fix secrets first, then auth/TLS on the bridges, then untrack the junk and dedupe the harness copies.** No code changes were made during this audit.

## 1. Inventory — what this tree actually is

| Area | Disk | Tracked files | Role |
|---|---:|---:|---|
| `hyperpipe-dsh/` | 6.4 G | 0 (nested repos) | DSH harness clones: live `deepseek-harness` 3.0 G + `.bak-alpha3` backup 3.1 G + `wt-codemode` 246 M |
| `models/` | 6.3 G | 0 | local model weights |
| `.dsh-standalone/` | 4.5 G | 8,401 / 9,872 (85%) | standalone DSH home: vendored `capabilities/` (rea 5,180 files, rea-android 1,788…), profiles, skills — **plus the tracked `.credentials.yaml`** |
| `ui/` | 2.7 G | 698 | Next.js 16 + React 19 studio app (95,177 LOC in `src/`, ~80% is a vendored harness UI clone) |
| `harness-updater/` | 1.6 G | 0 | harness update pipeline + 3× ~375 M cache clones (`live-line`, `rebase-line`, `rebase-pristine`) |
| `tools/` | 1.5 G | ~0 | Ghidra, jadx jars, nuclei binary, venvs (parse-venv 302 M) |
| `openset-llm/` | 419 M | 0 (own git) | upstream LLM server repo, healthy CI/tests |
| `.mcp-cli-bridge/` | 75 M | 478 | the gateway: `manifest.json` (18 upstreams, 40 wrappers, 17 binaries), `caps.mjs`, `codemode/` runtime |
| `repos/` | 88 M | 162 | own apps: alterego pc-agent (138 files), autonomy-anything, binary-anything |
| `parrot/`, `plugins/`, `site/`, `deploy/`, `docs/` | small | ~90 | node-kit gateway, theme plugin, static site, systemd/remote-access, docs |

- Tracked content is only **5.2 MB** of file bytes (9,872 files) — but the largest tracked blobs are binaries: `craft-anything-cli` 43.5 MB, `rust-anything` 37 MB, `skarn` 9.1 MB, plus vendored `dist/` bundles (6,255 files under `capabilities/*/dist|bin`). Git pack is 88 MB / `.git` 242 MB.
- Working tree is **dirty**: 140 files changed vs HEAD (+13,149/−2,270), 54 staged. HEAD is a rollback snapshot (`8500b4c`). Origin is a local path only (`/mnt/parrot/...`) — no hosted remote seen.
- No root `package.json`/workspace/CI. The root repo is a container/manifest, not a buildable project; each subproject carries its own toolchain (12 mixed npm+pnpm lockfiles).

## 2. Critical — fix before anything else

### C1. Live credentials committed to git (rotate + purge)
- `.dsh-standalone/home/.credentials.yaml` is **tracked and in history** (commits `012b4dd`, `69eb96e`): refs for `DEEPSEEK_API_KEY`, `OPENCODE_API_KEY`, `LOCAL_LLAMA_API_KEY`, `QWEN_API_KEY` + 2 browser-session grant secrets (43 chars each). Not gitignored. Working tree differs from HEAD only for OpenCode/Qwen (uncommitted rotation); the DeepSeek key is identical WT==HEAD.
- The same DeepSeek key is duplicated as literals in tracked profiles: `home/profiles/web/cordis.patch.yml:269,278` and `home/profiles/superagent/cordis.patch.yml:268,277` (hash-verified equal to the store value). Earlier snapshot commits (`f9f7769`) explicitly excluded credentials — later commits reintroduced them.
- `deploy/remote-access/bin/dsh-deepai-token-refresh:224-249` writes a fresh transport token into that same tracked store on every refresh (plus dated `.bak-token-*` copies beside it).
- Fix: rotate **all** keys (DeepSeek incl. the 2 profile literals, OpenCode, Qwen, browser-session secrets) → replace profile literals with `apiKeyEnv`/store refs (pattern already used elsewhere) → `git rm --cached` + `.gitignore` the store → purge history (`filter-repo`) and refresh clones. Treat history as compromised. Also untrack `.anonymous-user-id` if present.

## 3. High

### H1. Powerful APIs have no per-route auth (security #2, ui risk #3)
- 21 routes in `ui/src/app/api/**`; only `remote-access/route.ts:20-75` checks loopback. Everything else leans on `ui/src/proxy.ts` (Host allowlist anti-rebinding, cross-origin write blocks — good, but explicitly passes non-browser callers with no Origin/Sec-Fetch-Site, i.e. any local process/curl).
- Sensitive surface: `POST /api/tools` (`tools/route.ts:62` — arbitrary code exec, 200 k body, 600 s timeout), `POST /api/harness/rpc` (forwards any method), `POST /api/config` (persists API key; 0600 on write is good), `GET /api/harness/document` (home-wide file read, see M3). `.env.example:4` defaults `HOSTNAME=0.0.0.0`; README admits no-login/trusted-network. Any LAN/Tailscale peer (or loopback malware) reaching the port gets exec + file-read + key-write.
- Fix: require app-session/token check **inside** tools/rpc/config/document handlers; default bind to loopback; add CSP/security headers (today only Cache-Control); cap `proxyClientMaxBodySize` (currently 1 GB, `next.config.ts:17`).

### H2. Harness proxy auto-signs-in and defaults to 0.0.0.0
- `ui/scripts/harness-proxy.cjs:9,16,140` defaults `HOST=0.0.0.0`, `signIn()`s server-side with the harness token and injects that cookie into every proxied request, relaxes `frame-ancestors` to `*`. The standalone launcher defaults loopback (mitigates the common path), but direct runs / `HOSTNAME=0.0.0.0` expose the full harness unauthenticated LAN-wide.
- Fix: default `127.0.0.1`; require the app session cookie; never inject credentials for unauthenticated callers.

### H3. LAN bridge = plaintext token transport
- `deploy/remote-access/bin/dsh-lan-bridge:18,119` pipes LAN+Tailscale :7777 → loopback :7777 raw, no added auth/TLS; `?token=` links (`start-anything-ui.sh:140-150`) put the harness token in URLs (history/logs) over plaintext HTTP on the LAN leg; pairing cookie TTL is 1 year (`app-gate.cjs` + remote-access).
- Fix: Tailscale-only bind or tailnet HTTPS (`tailscale serve`), short TTLs, token out of URL where possible.

### H4. Updater auto-applies unverified code
- `harness-updater/check.mjs:5-16` trusts npm dist-tags (alpha included, max semver); `stage.mjs:24-44` clones upstream with warning-only fetch failures, resolves refs by version string — no tag signature/hash pin; `apply.mjs:93` installs `--no-audit`; `prove.mjs:41,47` runs `pnpm install` (intentionally not `--frozen-lockfile`) **and a full build of staged code before** the diff-audit (`:56-82`). A compromised registry/upstream = code exec as `celos`, then live-swapped. Positives: prove gate, backup/rollback, dry-run, run lock.
- Fix: verify npm `dist.integrity`/shasum, `git verify-tag` or pinned-commit allowlist, frozen lockfile post-stage, run diff-audit **before** any build exec.

### H5. The updater + harness line are entirely untracked
- `git ls-files harness-updater hyperpipe-dsh = 0`; both are `??`. The README-claimed daily `harness-updater.timer` does not exist (no units in tree; `systemctl --user cat` = not found). Loss of this box = loss of the updater and the Carlos line (1.6 G + 6.4 G).
- Fix: track `*.mjs/*.sh/config.json/README/line` patches (ignore `cache/staging/logs/backups`), commit the timer units or correct the README to manual-only.

### H6. pc-agent approval shim is fail-open
- `repos/alterego/pc-agent` itself is well-gated (`_approved()` + caps, `seams/providers/linux/write.py:115-126` `shell=True` by design), but `.mcp-cli-bridge/pc-agent-stdio.py:80-81` launches it with `PC_BRIDGE_PERMISSION_MODE=dontAsk` + `PC_BRIDGE_FULL_ACCESS=1` — disabling **all** approval dialogs incl. `always_ask` (`approval.py:21-35,63,141`) — plus a default bearer token `dsh-local-token` (`:22`) when unset. Additionally `command_rules.py:25-55` fails **open**: missing/invalid rules file → allow everything.
- Fix: random per-boot token; `dontAsk` opt-in env only; default-deny when rules file missing/invalid. Mitigated today by loopback+stdio launch — dangerous if ever exposed.

## 4. Medium

- **M1 Document route reads the whole home.** `ui/src/app/api/harness/document/route.ts:28-32` roots include `homedir()`+tmpdir; conversion is injection-safe (`execFile` argv, `:1,50`) but LibreOffice parsing is a parser-risk surface. Narrow roots to workspace dirs; require auth.
- **M2 No tests where it matters most.** `ui/` (116 k LOC): zero test runner/files (only 5 live-service probe scripts), no `loading/error/not-found/global-error` boundaries, `api/chat/route.ts:26` `graph.stream()` outside try/catch. Bridge Python (17 files incl. gateway `server.py`) also untested; its probe loops (`audit_tools.py:46-69`) block on `readline()` past the deadline, `kill()` without `wait()`/tree-kill, stderr→DEVNULL hides boot failures. Counterweights: pc-agent 427 tests, parrot gateway `node --test` incl. `security.test.mjs`, harness/openset upstream suites.
- **M3 Warn-only quality gates in ui/.** `eslint.config.mjs:15-29` downgrades react-hooks rules + `no-explicit-any` to warn; `tsconfig.json:10,81+` `skipLibCheck` + excludes 9 harness paths from typecheck. CI can pass with an invisible error backlog. Own-code hygiene is otherwise clean (0 `@ts-ignore`, 0 active TODOs, 6 `dangerouslySetInnerHTML` all vendored/static/highlighter — safety hinges on `highlightToHtml` escaping, duplicated in both seam copies).
- **M4 Systemd hardening absent.** All `deploy/` units + drop-ins: zero `NoNewPrivileges/ProtectSystem/PrivateTmp/UMask` (grep-verified); absolute `/home/celos` ExecStart paths; installed `hyperpipe-*` units only `UMask=0077`. Also deploy/ snapshot vs live `~/.config/systemd/user` drift (units referenced in docs not installed; `hyperpipe-dsh-web` binds `100.87.170.35:3080` directly). Token timer fires every 2 min.
- **M5 Rollback is partial.** Rollback gate checks only `app_http==200 && tools_ok` (`apply.mjs:99-104`); selfcheck/catalog failures don't roll back; standalone rollback re-downloads the old npm version mid-rollback; no backup retention/prune or disk preflight. Two mechanisms conflict: pin-check (`chmod -R a-w node_modules`) vs updater `npm install` into the same tree.
- **M6 Dependency pinning absent (Python) / loose (JS).** `repos/alterego/pc-agent/requirements.txt:2-7` all `>=` lower bounds, incl. Windows-only `pywin32` unconditionally (breaks Linux install); no `pyproject.toml`/lockfile anywhere outside vendored trees. JS: `ui` uses `^` ranges (Next `^16.5.1`, React `^19.3.1`, Electron `^45.6.1`) with lockfile present — `npm audit` is **clean** (7 low / 0 moderate+ / 978 deps). Node version skew: local v22.23.5 vs harness engines `^24.22.3 || >=26.13.1` and updater pinning 22 vs `start-dsh.sh` 24.22.3.
- **M7 Tracked junk & drifting counts.** 370 npm-cache files under `.mcp-cli-bridge/codemode/.home` (27 M, incl. a 6.5 MB blob in history), 8 `.plugin-manager` pnpm logs, `*.bak-*`, probe logs — all force-tracked despite ignores. README headlines “650 tools · 16 apps” vs generated map 655 entries/620 per-app sum vs theme plugin “642 tools · 15 apps”; binaries claimed 22 vs manifest 17 vs `repos/binary-anything` 23. `manifest.json` also hardcodes a machine-specific PATH with a stale scratch path.
- **M8 Config drift.** Code reads ~40 env names; `.env.example` documents ~15. Hardcoded `/home/celos` paths/ports (7777/39949/9401) across `harness-updater/config.json`, deploy bins, `start-dsh.sh:8` (even points outside this tree). `.assembly/` is 71 M of untracked agent scratch (8,614 files, 42 `.bak`, 52 logs) — `git add -A` risk. `site/build.py:118` `shutil.rmtree` rebuild + unescaped href/title (local-trusted only).

## 5. Low / hygiene

- `x.json:85` tracked bearer literal (likely public web-app string — confirm not account-scoped; move to env anyway). `.deepai-transport.json` live token untracked but **not ignored** — one `git add .` from committed. Stale `ui/.env.local.bak-20261209-*` (0600, ignored) — delete after rotation.
- No `import logging` in any scoped Python (114 `print()` in pc-agent; mitigated by JSONL event log with redaction). `.mcp-cli-bridge/app.env` tracked but 0 bytes (clean now). `parrot` build-catalog/build-stubs duplicate a diverged CATEGORIES table. `tools/anthropic-api.mjs:75-77` `--check-key` leaks first12+last4. Append-only logs with no rotation; `anything-stop.sh` stops only `dsh-web`.
- **Checked clean:** no CORS wildcards, no TLS-verify disabling, no `eval`/`Function` in `ui/src`, `execFile` argv-only in the document route, `subprocess.run` argv lists in bridge Python, no `pickle`/`yaml.load`/`os.system` in first-party Python, zero bare `except:`, `ui/.env.local` untracked+ignored+0600, Electron `contextIsolation/sandbox` with navigation lockdown (`main.cjs:212-270`), proxy.ts host/origin guards, `caps.mjs` drift verify (strongest hygiene in the repo), `binary-anything` argv-never-shell spawn.

## 6. Harness copies & tests roll-up (lead-owned)

- Upstream `hyperpipe-dsh/deepseek-harness` (0.2.3-alpha.4, `alpha4-rebase` branch, clean tree) is healthy: full GitHub CI (`ci.yml`, windows/macos, python), lefthook staged gates, vitest unit/e2e/web/perf suites, `typecheck`/`lint` scripts. `openset-llm` likewise has CI + test suite (note: its `get.sh:5` is unpinned `curl|bash` from `main`; `install.sh` by contrast pins llama.cpp SHA + verifies SHA256SUMS — the pattern to copy).
- Locally the harness is multiplied ~5×: live 3.0 G + `.bak-alpha3` 3.1 G (each 2.4 G `node_modules`) + `wt-codemode` 246 M + updater cache 3× ~375 M. ~3 G is pure backup-clone waste; wrong-clone edit risk is real (mitigated: updater/preflight target the right tree). Stale preflight report (2026-12-06) predates alpha4.
- Test balance across own code: **strong** — pc-agent (427), parrot gateway, autonomy/binary/superagent JS; **zero** — `ui/`, bridge Python, `site/build.py`. Root repo: no CI at all (only vendored `understand-anything` workflows exist under `.dsh-standalone/`).

## 7. Prioritized fix order

1. **Rotate + purge credentials (C1)** — keys in store + 2 profile patches + browser sessions; untrack, ignore, history-purge; add gitleaks pre-commit. *(Also fixes M7's `.deepai-transport.json` ignore.)*
2. **Auth inside exec/file/config APIs + loopback defaults (H1, H2, M1)** — token check in `/api/tools`, `/api/harness/rpc`, `/api/config`, `/api/harness/document`; `harness-proxy` default `127.0.0.1` + require app cookie; CSP headers; body-size cap.
3. **Remote-access tightening (H3)** — Tailscale-only or tailnet HTTPS; short pairing TTL; no token-in-URL.
4. **Fail-closed pc-agent shim (H6)** — random token, `dontAsk` opt-in, default-deny rules.
5. **Updater integrity + tracking (H4, H5)** — integrity/signature/frozen-lockfile, diff-audit before build; track updater sources + timer units; prune backup retention + disk preflight; resolve pin-check conflict.
6. **Untrack junk, dedupe clones (M7, §6)** — `git rm --cached` npm cache/logs/bak/probes; LFS or ignore vendored `dist/`+binaries; delete `.bak-alpha3` node_modules (or the clone); collapse updater cache to one pristine ref; gitignore `.assembly/` + `*.log`.
7. **Tests & gates (M2, M3)** — vitest in `ui/` (proxy guards, chat/tools error paths, appStorage), bridge Python smoke tests, `error.tsx` boundaries; promote react-hooks/any to error outside `harness/**`.
8. **Hardening & portability (M4, M6, M8)** — systemd drop-ins (`NoNewPrivileges`, `ProtectSystem=strict`, `UMask=0077`); pin pc-agent deps (`==`/lock, `pywin32` env marker); document all env vars; derive ROOT from script dir; regenerate README/theme counts from `capability-map.json`; single binaries source.

---
*Read-only audit — no files were modified. Evidence paths above are relative to the workspace root `/home/celos/super-anything`. Sub-audits: security (sec-audit), ui (ui-audit), Python/bridge (py-audit), ops (ops-audit); inventory/harness/deps by lead.*
