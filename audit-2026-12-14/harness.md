# Harness security and correctness audit — 2026-12-14

Auditor: audit-harness (read-only). Working dir: `/home/celos/Desktop/hyperpipe-dsh-app/hyperpipe-dsh-harness`.
Scope: DeepSeek Harness fork, live web profile, custom packages/plugins, secrets, running state. No file was changed except this report.

## Result

Result: OK
Facts: Audit completed. 2 High, 3 Medium, 8 Low, 4 Info findings. No live secret is in a tracked file. The live STE compressor altered tool output during this audit. The current branch is diverged from local `main` and lacks several security fixes. The live OpenCode shim is a stale duplicate process without inbound auth.
Cause: NONE
Not checked: Full upstream DSH source review. Runtime exploit tests for OpenUI XSS. `node_modules` integrity. Full test-suite execution. OpenUI browser behavior. Services outside the app scope (`0.0.0.0:3000`, `100.87.170.35:3456`, `100.87.170.35:7788`).

## 1. Custom code inventory and git state

Facts:
- Harness repo `origin` is `https://github.com/cc4480/hyperpipe-dsh-harness.git` (`git remote -v`).
- Upstream import commit is `f5103e8d` ("import: dsh 0.2.3-alpha.3 source"). `patches/` holds 12 upstream dependency patches. No local change in `patches/` (`git status --short patches/` is empty).
- Current branch is `openui-dsh-plugin` at `6a096ee5`, pushed to `origin/openui-dsh-plugin`. Local `main` is `ee581b40`, equal to `origin/main`.
- Merge base of `main` and `HEAD` is `c1faf73e`. `git log --oneline main..HEAD` has 4 commits. `git log --oneline HEAD..main` has 23 commits.
- Branch-only commits:
  - `6a096ee5` fix(tool-web): propagate `sourceTruncated` in web_fetch extraction (M4).
  - `9b2f08ca` fix(hyperpipe): narrow review exemption.
  - `715d7abc` test(hyperpipe): vendor sidecar suite.
  - `f8449542` feat(hyperpipe): Brave search, STE compressor v3 wiring, stable launch token, article extraction.
- `main`-only commits include security and correctness fixes:
  - `0782842e` OpenUI fence in a sandboxed iframe.
  - `b0c868a2` telemetry-stripped OpenUI bundle plus contract tests.
  - `8b1437a2` tool-binaries/codemode loopback default-deny and fail-closed quarantine.
  - `47d4c16a` tool-binaries network-layer scope.
  - `dcac605a`, `e4accf69`, `9561447e` ui-artifacts containment, symlink, and dedup fixes.
  - `d325a6f6` tool-fs-hashline rollback and verification fixes.
  - `2428fb1a` Code Mode in every preset; `82d7111c` native OpenUI Studio tab.
- Harness working tree is dirty:
  - `M .agents/skills/dsh-openui-renderer/SKILL.md`
  - `M packages/bundle/web-app/cordis.patch.yml` (`thresholdChars` 4000 to 12000, `skipTools`, `maxFacts`).
  - `?? packages/bundle/web-app/cordis.patch.yml.bak-runboard-20261212`
- App root `/home/celos/Desktop/hyperpipe-dsh-app` is a git repo. It has 4 commits. It tracks `opencode-shim/`, `plugins/ste-compressor/`, `ste-converter/`, `ste/`, `tools/`, `start-app.sh`, and docs/receipts (`git ls-files`, 34 files).
- App root dirty: `M plugins/ste-compressor/index.mjs` (the same STE-lite tuning: 12000 chars, `skipTools` adds `codemode_execute`, `maxFacts` 48).
- `hyperpipe-dsh-harness/` and `openui-standalone/` are nested repos, ignored by the app-root `.gitignore` (`/hyperpipe-dsh-harness/`, `/openui-standalone/`).
- `openui-standalone` is clean at `7ded322` ("env-gated bearer token on harness chat lane"). Its origin is `https://github.com/cc4480/openui-standalone.git`.
- Custom harness code is committed on one of the two branches, except the 3 dirty entries above. Web-profile files under `~/.dsh/profiles/web/` are not in git. Only `.bak-*` copies exist.

## 2. Findings

### HIGH

#### H-A — Live STE compressor alters and drops tool output (H1 residual)
- Where: `/home/celos/.dsh/profiles/web/` is not the loader for this plugin. The row is inserted in `hyperpipe-dsh-harness/packages/bundle/web-app/cordis.patch.yml:691-698`. Plugin: `/home/celos/Desktop/hyperpipe-dsh-app/plugins/ste-compressor/index.mjs:30` (`thresholdChars: 12000`) and `:35` (`skipTools: ['read', 'codemode_execute']`). Seam: `:266-280`. Spill: `:131-140`.
- What is wrong: The live plugin compresses every tool result over 12000 chars except `read` and `codemode_execute`. `grep`, `glob`, `pc_read_file`, `pc_search_files`, `bash`, and `web_fetch` results are converted into the STE summary. The converter drops lines and rewrites text. Observed live during this audit:
  - Bash output of 13,612 chars became a summary with marker `original saved: .../2026-12-15T02-20-29-922Z-bash.txt` and line `(+120 lines dropped; full text in saved original)`. Code lines were rewritten.
  - `grep` output of 188,148 chars became a 103-match summary. Details and line content were dropped. Result changed to `FAILED`.
  - The saved originals are in `/home/celos/Desktop/hyperpipe-dsh-app/vault/logs/ste-originals/`.
- Why it matters: The model acts on the summary, not the original. Code, paths, counts, and listings can change before they reach history. This is a correctness risk for agents and audits. Recovery requires the model to read the spill file. The plugin is loaded by absolute path from the app dir and is not in the harness repo. Its source is modified but not committed.

### MEDIUM

#### M-A — Current branch is diverged from local main and lacks security fixes
- Where: `git merge-base main HEAD` = `c1faf73e`. 23 commits on `main` are absent from `HEAD` (see Section 1 list). `git log --oneline main..HEAD` = 4 commits.
- Concrete results in the current tree:
  - `packages/client/ui-chat/src/client/fence/OpenUIFence.tsx:13-15,134` mounts the OpenUI renderer directly into the GUI DOM. `main` version at `0782842e` uses `<iframe sandbox="allow-scripts">` and `openui/frame.html`.
  - `apps/web/public/openui/frame.html` does not exist in the current tree (`ls`: No such file).
  - `packages/client/ui-chat/lib/client.js` has 0 matches for `frame.html` or `allow-scripts` (`grep -c`). The built client bundle serves the direct mount.
  - `packages/hyperpipe/tool-binaries/src/` has only `index.ts` and `scope.ts`. `main` has `egress.ts` and `egress-relay.ts` (`8b1437a2`, `47d4c16a`). Stale build output `packages/hyperpipe/tool-binaries/lib/types/egress.d.ts` exists while `src/egress.ts` does not. Source and lib disagree.
  - `packages/client/ui-artifacts/src/collect.ts` has no `lstat`, `realpath`, or symlink checks. `main` has them (`dcac605a`, `e4accf69`).
  - `packages/fs/tool-fs-hashline/` has 4 fewer fix commits from `main` (`d325a6f6` and earlier).
- Why it matters: The running source and built `lib` do not match one commit. Rebuilds from the current branch drop fixes already written on `main`. `main` lacks the branch's 4 commits (M4 web_fetch truncation fix, Brave search wiring, stable launch token, STE v3 wiring). A clean clone of either branch cannot reproduce the live app. The current branch lacks the OpenUI origin isolation fix (audit U1-U3), so untrusted model/web-derived OpenUI programs render in the GUI origin. Exploit not verified.

#### M-B — Live OpenCode lane uses a stale duplicate shim without inbound auth (M3 residual)
- Where:
  - Running process `1414785`: `node shim.mjs`, start time 2026-12-14 02:06:51. `/proc/1414785/cwd` = `/home/celos/super-anything/opencode-shim`.
  - `/proc/1414785/environ` has no `OPENCODE_API_KEY`. `/home/celos/super-anything/opencode-shim/shim.log:921` records `inbound_auth_unconfigured`; `:922` records `listening` on `127.0.0.1:3460`.
  - `systemctl --user status hyperpipe-opencode.service` = failed. `journalctl` says `Failed to start server. Is port 4096 in use?`. Running `pid 1414784` is `/home/celos/super-anything/.opencode/bin/opencode`, not the app unit binary `/home/celos/Desktop/hyperpipe-dsh-app/.opencode/bin/opencode`.
  - `hyperpipe-opencode-shim.service` = inactive (dead), result exit-code, dependency failed.
  - App copy `opencode-shim/.env` (0600) has `OPENCODE_API_KEY`, and the app unit drop-in `envfile.conf` loads it. The live process does not read it.
  - The two shim copies differ (`diff`): super-anything `shim.mjs` (mtime 2026-12-13 10:43) adds `SHIM_PORT`/`SHIM_UPSTREAM`; app copy mtime 2026-12-11 07:14.
  - Live log `/home/celos/super-anything/opencode-shim/shim.log` is mode 0664; dir is 0775. App log is 0600.
- What is wrong: The app's own systemd services do not run. A different project's manual shim and opencode process hold ports 3460 and 4096. The inbound bearer gate in `opencode-shim/shim.mjs:81-87,509-510` is fail-open when `OPENCODE_API_KEY` is absent. The running process has no key.
- Why it matters: Any local process can use the OpenCode lane and its quota. The app's `.env` key and service are not live. Restarting the app units fails with `EADDRINUSE`. The fix documented in `FIXES-2026-12-11.md:32-41,74-94` is not active now.

#### M-C — OpenUI harness lane is enabled with a fail-open auth gate (H2 residual)
- Where:
  - `/home/celos/.config/systemd/user/hyperpipe-openui.service.d/override.conf:4` sets `OPENUI_ENABLE_HARNESS=1`.
  - `/home/celos/Desktop/hyperpipe-dsh-app/openui-standalone/examples/app-frameworks/svelte/src/routes/api/chat/+server.ts:409-411` warns that `OPENUI_LANE_TOKEN` is unset and the gate is fail-open. `:428` checks the harness enable flag. `:439` calls `harnessTokenGate`.
  - No systemd unit or env file sets `OPENUI_LANE_TOKEN` (`grep` in `/home/celos/.config/systemd/user/` and start script: 0 matches).
  - Running OpenUI process `2348859` has these env names: `QWEN_API_KEY`, `THESYS_API_KEY`, `EMBER_PROXY_TOKEN`, `OPENCODE_API_KEY`, `MODEL_API_KEY`, `OPENAI_BASE_URL`, `OPENUI_ENABLE_HARNESS`. Values were not printed.
  - `start-openui.sh:27` sets default `HOST=127.0.0.1`; `:57` copies `QWEN_API_KEY` and base URL from `~/super-anything/ui/.env.local`; `:90` exports `THESYS_API_KEY`, `EMBER_PROXY_TOKEN`, `OPENCODE_API_KEY` into Vite.
  - Listener: `ss` shows `127.0.0.1:5173` only. No tailnet bind.
- What is wrong: Remote exposure from prior H2 is fixed. The server is loopback-only. But the agent-spawning harness lane is turned on while its bearer token is unset. The process holds multiple provider credentials.
- Why it matters: Any local process or local browser can call `/api/chat` on `127.0.0.1:5173`, drive the harness lane, and use seated paid provider credentials. Severity is lower than prior H2 because exposure is loopback-only. Fix: seat `OPENUI_LANE_TOKEN`, or remove `OPENUI_ENABLE_HARNESS=1`.

### LOW

#### L-A — `start-app.sh` waits on and opens the wrong host
- Where: `/home/celos/Desktop/hyperpipe-dsh-app/start-app.sh:12-14` polls `http://127.0.0.1:3080/`; `:18` opens `http://127.0.0.1:3080/`. Live unit binds `--host 100.87.170.35 --port 3080`. `ss` shows only `100.87.170.35:3080`.
- What is wrong: The readiness loop never succeeds for the live bind. The browser URL is not the service URL.
- Why it matters: Desktop launcher waits 30 s and opens a dead page. L1 is only partly fixed.

#### L-B — `ui-artifacts` in current branch follows symlinks and lacks realpath containment
- Where: `packages/client/ui-artifacts/src/collect.ts:140` (`source = ...`), `:143` (`stat(source)` follows symlinks), `:151` (`readFile(source)`), `:161-170` (`join(this.root, storedPath)`). `file()` at `:103-114` does a string `relative()` check only.
- What is wrong: A changed workspace path that is a symlink to a host-readable file is copied into the artifact store. The `main` branch has a symlink/realpath fix (`dcac605a`, `e4accf69`).
- Why it matters: The store is served over the authenticated artifact route. Symlink changes can copy files the workspace should not expose. Same-user access limits impact.

#### L-C — Sandbox worker can read the whole host filesystem (read-only)
- Where: `packages/hyperpipe/sandbox/src/confinement.ts:76-81`: `--unshare-net`, `--ro-bind / /`, `--tmpfs /tmp`, `--die-with-parent`. Environment allowlist at `:30,117-125`.
- What is wrong: Network and write isolation are strong. The whole host root is still readable inside the worker. This includes `~/.dsh/.credentials.yaml`, sessions, and SSH keys. Worker AST bans imports/open, which limits direct reads today.
- Why it matters: Defense in depth is weak. A future worker escape or allowed builtin could read host secrets. The prior audit listed this as a strength; it is a read-confidentiality gap.

#### L-D — Long-lived web auth and static launch token
- Where: live profile `/home/celos/.dsh/profiles/web/cordis.patch.yml:249-251` sets `cookieMaxAgeDays: 3650`. `packages/host/authentication-token/src/browser-auth.ts:78-90` reads a stable token from `DSH_LAUNCH_TOKEN_FILE`. File `/home/celos/.dsh/launch-token` is 0600, 44 bytes. Drop-in sets `DSH_LAUNCH_TOKEN_FILE`.
- What is wrong: A 10-year cookie and a never-rotated token. `authentication-token` row is enabled in `packages/bundle/web-app/cordis.patch.yml:268-269`.
- Why it matters: A leaked browser cookie or token is valid for years. No rotation procedure exists in the profile. Service log redacts the URL token (`DSH_REDACT_URL_TOKEN=1`; journal shows `?token=<redacted>`). That part is good.

#### L-E — App systemd user units are disabled at boot
- Where: `systemctl --user is-enabled` returns `disabled` for `hyperpipe-dsh-web`, `hyperpipe-opencode`, `hyperpipe-opencode-shim`, `hyperpipe-openui`. `hyperpipe-log-rotate.timer` is `enabled`.
- What is wrong: Units work only after a manual start or the desktop launcher.
- Why it matters: After login/reboot the app does not start. Combined with L-A, the launcher is not a reliable start path. Current live web process was started manually/transiently (`active since 20:11:05`).

#### L-F — Live shim log is world-readable
- Where: `/home/celos/super-anything/opencode-shim/shim.log` mode 0664; directory `/home/celos/super-anything/opencode-shim` mode 0775. `shim.log` logs request ids, model ids, and 57-tool name lists at line 2852. `grep -c -E 'sk-|phc_|Bearer '` = 2 (both lines are ordinary `/opencode/` model names and error text, not keys).
- What is wrong: The live lane log is readable by other local users. The app copy `opencode-shim/shim.log` is 0600.
- Why it matters: Local users can read session metadata and tool names. No live key leak was found.

#### L-G — Uncommitted policy/config changes affect the live app
- Where:
  - `packages/bundle/web-app/cordis.patch.yml:691-698` is modified but not committed.
  - `.agents/skills/dsh-openui-renderer/SKILL.md` is modified but not committed; it now demands that every assistant reply be one OpenUI fence.
  - App root `plugins/ste-compressor/index.mjs:30-38` is modified but not committed.
  - `packages/bundle/web-app/cordis.patch.yml.bak-runboard-20261212` is untracked.
- What is wrong: The live app reads uncommitted files from two repos. A clean clone or rollback differs from the running state.
- Why it matters: Reproducibility and auditability are reduced. The skill change is a prompt-policy change with no review record.

#### L-H — Custom `tool-fs-hashline` tools bypass web-app preset tool disabling
- Where: `packages/bundle/base/cordis.patch.yml:314-316` inserts `tool-fs-hashline` on the host plane. `packages/bundle/web-app/cordis.patch.yml:586-609` disables `tool-bash`, `tool-jobs`, `tool-fs`, and `tool-fs-search`, but never disables `tool-fs-hashline`.
- What is wrong: `pc_read_file`, `pc_search_files`, `pc_edit_hashline`, and `pc_revert_hashline` stay in the host tool registry for every preset. The `ste` preset says "Minimal tools by design" (`packages/bundle/web-app/presets/ste.patch.yml:3`) but still receives these file tools.
- Why it matters: Least-privilege scoping is incomplete. The write tools `pc_edit_hashline` and `pc_revert_hashline` are available even where the preset disables edit-capable tools.

### INFO

#### I-A — Secrets and IP scan result
- Tracked harness and app files contain no live credentials. Matches are test fixtures only:
  - `apps/web/tests/rich-text-quotes.e2e.ts:32` (`sk-1234...`).
  - `packages/session/session-telemetry-otel/tests/fixtures/driver.ts:47`.
  - `packages/credentials/credentials-local/tests/local.spec.ts:67-68`.
  - `packages/session/message-quotes/tests/quote-user-text.client.spec.tsx:16,59`.
  - Test IPs `100.87.170.35:5173/3080` in `plugins/ste-compressor/test.mjs:66-67` and `ste-converter/test.mjs:70-71`.
- Real credentials live in `/home/celos/.dsh/.credentials.yaml` (0600; refs `ANTHROPIC_API_KEY`, `QWEN_API_KEY`, `OPENCODE_API_KEY`, `MODEL_API_KEY`, `BRAVE_API_KEY`, `DEEPSEEK_API_KEY`), `opencode-shim/.env` (0600), `.opencode/opencode.env` (0600), and `launch-token` (0600).
- The live profile uses `apiKeyEnv` references only. No inline key/password/token value is present (`grep` 0 matches for secret assignment patterns).
- Hardcoded PostHog project key `phc_3OLW...` is in tracked `openui-standalone` source: `docs/lib/analytics.ts:7`, `packages/lang-core/src/telemetry/shared.ts:2`, `packages/openui-cli/src/lib/posthog.ts:5`. It is a public client telemetry key, not a live API credential. The installed bundle in `apps/web/public/openui/openui-bundle.min.js` has 0 `phc_` and 0 `posthog` matches (`grep -c`). The main-branch strip contract keeps it out.

#### I-B — Live web service and profile exposure
- `hyperpipe-dsh-web.service`: active, PID `2348847`, `apps/cli/lib/bin.js web --host 100.87.170.35 --port 3080`. Journal: `listening on 100.87.170.35 over plain HTTP` and `http://100.87.170.35:3080/?token=<redacted>`. Tailnet WireGuard encrypts the link. HTTP is plain at the app layer. Token is gated by `authentication-token`.
- Unit environment: `DSH_REDACT_URL_TOKEN=1`; drop-in `DSH_LAUNCH_TOKEN_FILE=/home/celos/.dsh/launch-token`. `DSH_PERMISSION_MODE` is unset. Base default is `workspace-write` + `ask` (`packages/bundle/base/cordis.patch.yml:253-256,269-272,274-287`). This audit session reports `danger-full-access` and approval disabled from its runtime context; that is a session policy, not a profile override.
- Live profile `~/.dsh/profiles/web/cordis.patch.yml`:
  - `ui-openui-studio` is disabled (`:276-283`), URL `http://127.0.0.1:5173/`.
  - `ui-artifacts.root: /home/celos/Desktop/hyperpipe-dsh-app/artifacts` (`:252-254`). The directory does not exist. Plugin `packages/client/ui-artifacts/src/collect.ts` creates it on demand. Service `UMask=0077` makes new dirs 0700.
  - Providers: Qwen token-plan endpoint, local shim `http://127.0.0.1:3460/v1` (`:112`), Meta API, DeepSeek. All use env/credential refs (`apiKeyEnv`).
  - Persona (`:255-267`) grants every tool and self-repair/restart authority.
  - `agent-preset-registry.default: ptc` (`:269-271`). Web search provider `brave-search`, fetch provider `http` (`:286-289`).
- App bundle patch `packages/bundle/web-app/cordis.patch.yml`: inserts `web-search-brave` (`:684-686`) and absolute-path `ste-compressor` (`:691-698`); disables host-plane tool rows (`:586-609`); connection `trustedHosts` comes from `webStartup` (`:259-266`); auth token row enabled (`:268-269`); webserver host/port from `webStartup` (`:196-205`).

#### I-C — Systemd service state summary
- `hyperpipe-dsh-web`: active (running), 100.87.170.35:3080.
- `hyperpipe-openui`: active (running), 127.0.0.1:5173.
- `hyperpipe-opencode`: failed (exit 1, port 4096 in use).
- `hyperpipe-opencode-shim`: inactive (dead), dependency failed.
- Manual stale processes: opencode `127.0.0.1:4096` (PID 1414784) and shim `127.0.0.1:3460` (PID 1414785), both from `/home/celos/super-anything`.
- `hyperpipe-log-rotate.timer`: enabled/waiting.
- Outside scope listeners on tailnet: `100.87.170.35:3456`, `100.87.170.35:7788`, `100.87.170.35:443`, `100.87.170.35:8443`; LAN/wildcard: `0.0.0.0:3000`, `0.0.0.0:22`.

#### I-D — OpenCode shim code and profile links
- App shim `opencode-shim/shim.mjs:81-87` computes `INBOUND_KEY` and logs `inbound_auth_unconfigured` when unset. `:502-510` checks loopback `Host` and, for `POST` with a key seated, `bearerAuthorized(req.headers.authorization, INBOUND_KEY)`. `:572` listens on `127.0.0.1:3460`. App `.env` (0600) has `OPENCODE_API_KEY`. Core logic is sound; activation is the issue (M-B).
- Profile `package.json:5` links `@deepseek-ai/dsh-subagent-claude-code` from the harness checkout (`link:/home/.../packages/subagent/subagent-claude-code`). The link is local and absolute.
- `start-openui.sh` default node path is v24.22.3; dsh-web uses v22.23.5. This matches their package requirements observed in `receipts/app-hygiene.md:11`. Not a defect.

## 3. Prior findings mapping

### H2 — OpenUI dev server on tailnet, no auth, agent-spawning lane, paid API lanes
Status: REMEDIATED for remote exposure. RESIDUAL local exposure (M-C).
Facts:
- `ss -ltnp` shows `127.0.0.1:5173` only. Prior tailnet IP `100.87.170.35:5173` is closed.
- `start-openui.sh:27` defaults to `HOST=127.0.0.1`. Comment documents the loopback rule (`:9-14`).
- `openui-standalone` commits `7db8047` (loopback bind + default-deny harness lane) and `7ded322` (env-gated bearer token) are committed on its `main` and clean.
- Live profile disables `ui-openui-studio` (`~/.dsh/profiles/web/cordis.patch.yml:276-283`).
- Residual: service drop-in sets `OPENUI_ENABLE_HARNESS=1`; `OPENUI_LANE_TOKEN` is unset; gate is fail-open (`+server.ts:409-411,439`); process holds QWEN/THESYS/EMBER/OPENCODE/MODEL credentials (`/proc/2348859/environ` names). Listener is loopback only, so remote risk is closed. The local quota/agent-lane hole remains.
- Recommendation: set `OPENUI_LANE_TOKEN` in the unit/drop-in, or set `OPENUI_ENABLE_HARNESS=0`, then restart.

### M2 — Repo and release hygiene
Status: PARTIALLY FIXED. New divergence issue found (M-A).
Facts:
- Dirty harness tree: reduced from 21 modified files + untracked packages to 2 modified files + 1 untracked `.bak` (Section 1). New untracked `.bak-runboard-20261212` inside checkout. App root has 1 uncommitted plugin file.
- Untracked `.bak` files outside `backups/`: 1 in harness (`packages/bundle/web-app/cordis.patch.yml.bak-runboard-20261212`). App root `.bak` files are ignored by `/home/celos/Desktop/hyperpipe-dsh-app/.gitignore:24` and archived under `backups/` (`receipts/app-hygiene.md:14-26`).
- `pnpm-lock.yaml` was regenerated with no diff (`receipts/app-hygiene.md:7-10`). Checkout status for it is clean.
- CI workflow `.github/workflows/hyperpipe-gates.yml:14` now names the real packages (`codemode`, `sandbox`, ...). `grep superagent` = 0 matches. Prior broken CI reference is fixed.
- App root is now a git repo with 4 commits (`f088372` through `e482ddf`). This was not true at the prior audit.
- Test gaps: branch `packages/client/ui-artifacts/` has no `tests/` dir (main has tests). `openui-standalone` has `tests/laneAuth.test.mjs` (15 tests per receipt). `opencode-shim` still has no HTTP-layer tests (`opencode-shim/` files: `shim-lib.test.mjs`, `sync-model-capabilities.test.mjs` only).
- OpenUI app lockfile duplication: not checked in this audit.
- New items: branch divergence (`openui-dsh-plugin` vs `main`) and uncommitted policy/config changes; see M-A and L-G.

## 4. Verified strengths (do not regress)
- No live secrets in tracked git files. Credential files are 0600. Profile uses env references only.
- Web GUI URL token redaction in journal (`<redacted>`); launch token file 0600; drops `?token=` from logs via `DSH_REDACT_URL_TOKEN=1`.
- OpenUI dev server loopback bind; `openui-standalone` clean commits for loopback and lane gate; `ui-openui-studio` disabled.
- OpenCode shim: loopback bind, Host check, bearer gate with timing-safe compare present; app `.env` 0600; app log 0600.
- Ste-compressor: fail-closed spill (no replacement without saved original), retention pruning, 0600/0700 file modes (`index.mjs:131-156,242-245`), numbers guard, declaration of loss. The live accuracy problem (H-A) remains.
- Sandbox: `--unshare-net`, `--die-with-parent`, env allowlist with tombstones, AST bans, fail-closed sidecar catalog (`confinement.ts`; `packages/hyperpipe/codemode/src/gate.ts`; prior audit tests).
- Artifacts HTTP route: active types forced to download, `nosniff`, CSP `sandbox; default-src 'none'`, sanitized filename (`packages/client/ui-artifacts/src/index.ts:96-108`). Writes are limited by `maxFileBytes` and serialized by queue (`collect.ts`).
- Web_fetch truncation signal: branch `packages/web/tool-web/src/fetch.ts:259,348` propagates `sourceTruncated` through extraction and result (M4 fixed on branch). This fix is not on `main`.
- Installed OpenUI bundle `apps/web/public/openui/openui-bundle.min.js`: 0 `phc_`, 0 `posthog` matches. Main has contract tests; current branch does not.
- App `.gitignore` excludes credential files, nested repos, logs, backups, vault, and `.env*`.
- Tool-web fetch has conversion depth ceiling `MAX_CONVERSION_DEPTH = 512` (`fetch.ts:126-138`) and external content notice; good baseline.

## 5. Not checked
- Full test suites (vitest, hyperpipe_gates.py, node tests).
- Runtime OpenUI XSS exploit test.
- Upstream dsh diff review (only local commits reviewed).
- `node_modules` package integrity and lockfile content audit.
- Other projects' services (super-anything, 3456, 7788, 3000).
- Credential values were never printed; only env names and file modes were checked.
- Whether the running web process's `lib` files were built from `main` or from `openui-dsh-plugin` (mtimes and contents conflict; see M-A).
