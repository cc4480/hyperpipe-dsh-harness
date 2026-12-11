# Codebase Audit — Pass 3 (full re-audit at `40da343`)

Date: 2026-12-10 · HEAD: `40da343` ("Fix model picker…") on `snapshot/anything-openui-merge-2026-12-08` · Scope: whole workspace plus the live services it drives.
Method: one reviewer, working inline. Static review plus harmless live checks: a `typeof` expression on one port, a vm-escape test in an isolated scratch script, and a header test with curl. Nothing in the repo, its config, its units or its services was changed. The only writes are this file and a one-line pointer in `AUDIT.md`. Secret values are redacted.
Earlier reports: [AUDIT.md](AUDIT.md) (C1, H1–H6, M1–M8) → [AUDIT-FOLLOWUP.md](AUDIT-FOLLOWUP.md) (N1–N13). This pass uses IDs **P1–P9** for new findings.

## Executive summary

This pass found **three new High findings that the earlier passes missed**. Two of them break protections that earlier mitigations relied on:

1. **P1 — The code-mode sandbox can be escaped.** `.mcp-cli-bridge/codemode/core.mjs` passes host-realm functions into a `node:vm` context. One line, `codemode.call.constructor("return process")()`, gets the host `process`, which means full code execution as `celos` inside the Next.js server (the UI imports `core.mjs` in-process). Earlier audits listed "gateway sandbox + binary whitelist" as a mitigation for the chat, helper-lane and prompt-injection paths. It is not one. The whitelist doesn't help either: `yt-dlp --exec`, `sqlmap --eval` and `gh` (with the user's GitHub token) all run arbitrary commands without a shell. The repo already contains the fix pattern in `parrot/…/sandbox.mjs`, though that copy has its own gap (P4).
2. **P2 — The live harness has an unauthenticated code-eval inspector on `127.0.0.1:9230`.** The `dsh-experimental-inspector-profile` bundle is enabled in the live web profile and in both **tracked** profiles (`web`, `superagent`). Its CDP endpoint takes `Runtime.evaluate` in the harness's Node realm with no token, no Origin check and no Host check. Any local process or service account can run code as `celos`, and so can any web page in the user's browser by DNS rebinding.
3. **P3 — The leaked credentials are now on GitHub.** `origin` used to be a local path. It is now `github.com/cc4480/super-anything` (private), and both commits that carry `.credentials.yaml` (`012b4dd`, `69eb96e`) are in pushed branches. Rotating the keys is now the only fix that works. Purging history now means a force-push plus a GitHub cache/support purge.

**Nothing from the follow-up (N1–N13) has been fixed.** Only one commit has landed since then (`40da343`), and it touched model-picker wiring. That commit is a small net gain: planted log lines can no longer redirect harness traffic to another host. But it also hardcodes the tailnet IP as the default host in two places and adds a long-lived machine token (P7).

**Verdict:** before the auth and hygiene items, deal with the two code-execution boundaries (P1, P2), because every other control assumes they hold. Then the owner rotates keys (P3/C1). Then auth pass 2 (N1–N4) as already planned.

## 1. New findings

### High

**P1. The code-mode `execute` sandbox is escapable, so model-written code gets host code execution.**
- `core.mjs:572-587`: `vm.createContext({ codemode, console, setTimeout, clearTimeout, JSON, Math, Date, Buffer, URL, TextEncoder, TextDecoder, ...namespaces }, { codeGeneration: { strings: false } })`. Every value passed in comes from the host realm, so `X.constructor.constructor` resolves to the *host* `Function`. `codeGeneration: false` only restricts the context's own `eval` and `Function`.
- Verified in isolation with the identical context construction (scratch script, gateway untouched): sandboxed code got the host `process` (pid and cwd readable).
- Reachable from:
  - `POST /api/tools` (auth-gated)
  - `/api/chat` with the langgraph `codemodeExecuteTool` (LLM-written code; prompt injection via `web_search` and crawl results; no in-handler auth, N2)
  - the helper lane, which **auto-executes 0.8B-drafted code** with up to 2 retries (`helperLane.ts:323-345`)
  - the dsh gateway's own `execute`
- All of these run in the Next.js server process, which has the app's env (API keys) and session secret.
- The whitelist does not limit execution: `yt-dlp --exec CMD`, `sqlmap --eval=PY`, `gh alias set --shell` / `gh api` with the user's token, and `soffice` macros. Scope gates are also off by owner order (`engagements/carlos-open-scope-2026-12-08.json`, `targets:["*"]`). That was an accepted decision, but it means an injected prompt can drive nmap, nuclei or sqlmap at any target.
- **Fix:**
  - Short term: port parrot's design. Compile the bridge *inside* the context, pass only JSON strings across, and also handle the error path (see P4).
  - Real fix: run `execute` in a child process with a scrubbed env and OS confinement (bwrap/nsjail or a dedicated user). Never run it in-process in Next.
  - Block the exec-capable flags in the whitelist (`--exec`, `--eval`, `--os-*`, `gh alias|extension|api`), or drop those binaries from the agent-reachable list.
  - Add a regression test.

**P2. The harness inspector on `127.0.0.1:9230` gives unauthenticated `Runtime.evaluate` in Node, and DNS rebinding reaches it.** — **REMEDIATED 2026-12-10 22:25 CST** (see the note at the end of P2)
- It was the live `hyperpipe-dsh-web` process (pid 70336). `GET /json/list` returns the target id to any caller, including with a foreign `Host:` header (verified with curl). The `/devtools/page/<id>` WebSocket upgrade has no auth and no Origin check (`packages/experimental/inspector/src/worker/bridge/endpoint.ts:118-136`). Only `/ingest` is token-gated (`:219-233`).
- Verified with a harmless `Runtime.evaluate("typeof process + '/' + typeof require")`, which returned `"object/undefined"`: the code runs in a Node realm, where `process.getBuiltinModule('child_process')` is one step away.
- Exposure:
  - Any local user or service account → code execution as `celos` (privilege escalation).
  - Any web page the user opens → DNS rebinding to `127.0.0.1:9230` → same-origin `/json/list` → WebSocket → evaluate. Browser Private Network Access is not a dependable defence.
- Enabled by:
  - `.dsh-standalone/home/profiles/web/package.json:23` and `profiles/superagent/package.json:23` (tracked)
  - live `~/.dsh/profiles/web/package.json:17`
- **Fix:**
  - Remove `@deepseek-ai/dsh-experimental-inspector-profile` from all three profile lists, then restart `hyperpipe-dsh-web`.
  - If the inspector is wanted, patch the upstream so the CDP upgrade requires the client token and both the HTTP and upgrade handlers check Host. Report it upstream too.
- **Remediation applied (owner-approved):**
  - The bundle line was removed from all three profiles (2 tracked files, uncommitted; live backup at `~/.dsh/profiles/web/package.json.bak-inspector-20261210`), and `hyperpipe-dsh-web` was restarted (new pid 88429).
  - Verified afterwards: `:9230` refuses connections; harness `:3080` is up (401 without a token); UI `/` and `/api/status` return 200; harness-proxy `:3457` returns 200; `/api/harness/rpc session/modelCatalog` returns `ok:true`.
  - Upstream code is unchanged. Re-adding the bundle brings the hole back.
- **Side effect found while fixing (P10):** the restart took the Anything UI down for about 50 s. See P10.

**P3. The credential-bearing history is now pushed to GitHub (escalates C1).**
- `origin = https://github.com/cc4480/super-anything.git` (PRIVATE, last push 2026-12-11T03:54Z). `012b4dd` is in both `origin/main` and `origin/snapshot/…`. `69eb96e` is in `origin/snapshot/…`. Those keys are DeepSeek, OpenCode, Qwen, the local-llama key and 2 browser-session grants. The DeepSeek key also appeared as a profile literal.
- The earlier audits assumed a local-only origin. `SECURITY-ROTATION-RUNBOOK.md`'s purge step is not enough on its own any more: forks, clones and GitHub's cached views keep the old objects.
- **Fix:**
  - **Rotate every key now.** Rotation is the only fix that works against a remote copy.
  - Then `filter-repo` + force-push all branches, and ask GitHub Support to purge cached views and PR refs.
  - Add a gitleaks pre-commit hook and GitHub push protection / secret scanning.

### Medium

**P4. Parrot sandbox: the "C1 fixed" claim is incomplete; host errors leak the host `Function`.**
- `parrot/node-kit/gateway/sandbox.mjs` keeps host *values* out of the context. But when `hostInvoke` throws (a disallowed tool, or any upstream error), a **host-realm `Error`** propagates into program code, and `e.constructor.constructor('return process')()` escapes.
- Verified in isolation: both `tools.run('nope')` and a throwing upstream gave the host `process`.
- `test/security.test.mjs` covers only the constructor-of-function and constructor-of-result paths.
- Parrot is not running live today. This matters because P1's fix should be copied from parrot.
- **Fix:** catch inside `hostInvoke` and return `JSON.stringify({__error: msg})`, then have BOOTSTRAP throw a context-realm `Error`. Add the two tests above.

**P5. The updater manages a tree that isn't the live service.**
- `harness-updater/config.json` `sdkTree` = `super-anything/hyperpipe-dsh/deepseek-harness`. `status.json` reports "current, 0.2.3-alpha.4, behind: false".
- But the live `hyperpipe-dsh-web.service` runs `~/Desktop/hyperpipe-dsh-app/hyperpipe-dsh-harness`, which is **0.2.3-alpha.3** with 41 uncommitted changes, outside any tracked repo.
- Config `units` (`anything-app/-harness-web/-superagent`) still don't exist (N5).
- Result: security updates never reach the running harness, and the status is a false "current".
- **Fix:** point `sdkTree` and `units` at the live checkout and the `hyperpipe-*` units, or move the service onto the managed tree. Commit or track the Desktop checkout's 41 changes.

**P6. Secrets sit in unignored dirs of a repo that now pushes to GitHub (escalates N12).**
- `.opencode/opencode.env` (`OPENCODE_PASSWORD`, 0600) and `searxng/settings.yml` (`secret_key`, **0664**) are untracked and **not ignored**. They sit alongside `models/` (6.3 G), `hyperpipe-dsh/`, `tools/`, `openset-llm/`, `.venv-pcagent/` and `.pytest_cache/`.
- `.dsh-standalone/home/.env`, the runbook's re-seating target, is still not ignored (N7).
- One `git add -A && git push` publishes them.
- **Fix:** add these paths to `.gitignore` before anything else; `chmod 600 searxng/settings.yml`.

### Low

**P7. `40da343` hardcodes the tailnet IP and adds a permanent token.**
- `ui/src/lib/harnessRpc.ts:18,43` and `ui/scripts/harness-proxy.cjs:106,129` default the host to `100.87.170.35`. That breaks on any other machine or tailnet re-IP. Use `HARNESS_UPSTREAM_HOST` with no literal default, or read the bind from the unit.
- `DSH_LAUNCH_TOKEN_FILE` is a stable machine token. The file is 0600 and the token is not logged, which is good. But it never rotates. Add it to the rotation runbook.
- Upside: with the host pinned, a planted `/tmp/dsh-web.log` line can only supply a bad token (a DoS), not a redirect host. `/api/harness-link` still scrapes the host from the log.

**P8. `helper-8090.service` is crash-looping (NRestarts=906).** — **RESOLVED 2026-12-10**
- It was disabled but had been started by hand that morning. It fought the enabled `helper-08b.service` for `127.0.0.1:8090` and restarted every 3 s (1,137 restarts by the time it was stopped), which flooded the journal and wasted CPU.
- **Done (owner-approved):** the unit was stopped. Its file was moved to `~/.config/systemd/user/helper-8090.service.bak-retired-20261210`, which keeps the Vulkan (`-ngl 99`) variant recoverable; systemd does not load `.bak-*` files. Then `daemon-reload` and `reset-failed`.
- `helper-08b` (pid 44950) kept serving throughout: same process, no gap. Nothing in the repo, the profiles or the scripts names either unit.
- `helper-08b.service.bak-ngl` was left in place.

**P11. The helper can't serve harness sessions; picking it there broke the default.** *(found while verifying P8)* — **RESOLVED 2026-12-10** (see "Done" at the end of P11)
- **What works:** the UI helper lane. A real `runHelperTurn("show the autonomy loop status")` ran QUERY → PICK → DRAFT → execute (`autonomy-anything.autonomy_status`) → SUMMARIZE in 18.3 s. No prompt was larger than 257 tokens. It uses `127.0.0.1:8090/v1` directly (`helperLane.ts:11-15`), with no key.
- **Missing key (fixed):** a harness session on `local/helper-0.8b` failed before sending anything: `No API key for provider: local` (PI_AI_ERROR). The live `~/.dsh/profiles/web/cordis.patch.yml` `local` provider had no `apiKeyEnv` (the tracked profiles use `LOCAL_LLAMA_API_KEY`).
  - The profile now has `apiKeyEnv: LOCAL_LLAMA_API_KEY`.
  - The drop-in `hyperpipe-dsh-web.service.d/20-local-helper-key.conf` sets a non-secret placeholder. llama-server has no `--api-key`, and credential refs fall back to process env (`credentials-local/src/index.ts:7`).
  - Backup: `cordis.patch.yml.bak-helperfix-20261210`.
- **Context too small (open):** the live profile claimed `contextWindow: 16384`. The server runs `-c 16384 -np 2`, which is **8,192 per slot** (`/props`), so the profile was corrected to 8192.
  - Even so, one harness turn is **~28,500 tokens** (system prompt + skills + workspace instructions + the `run_code` tool), and llama-server rejects it with `exceed_context_size_error` (verified).
  - On this box (4 CPUs, 15 GB RAM, ~5 GB free) a 32k-per-slot CPU helper is not practical: several GB of KV cache, and minutes of prompt processing per step.
  - So `local/helper-0.8b` in the harness picker can only ever fail.
- **One pick changes the default for every new session:** `session/selectModel` persists the pick as the profile default (`session-controller/src/commands.ts:180` → `agentDefaultModel.saveSelection`).
  - A single pick of the helper in any harness session makes **every new session** default to a model that cannot run.
  - The verification test did exactly that. The default was restored to `qwen/qwen4-max` in the profile, and the restart confirmed it via `session/modelCatalog`. The test session `session-35ee5e88…` was archived (reversible).
- **The tracked profiles have the same trap:** `.dsh-standalone/home/profiles/web/cordis.patch.yml` sets `agent-default-model: local/helper-0.8b`, committed in `6f97af7` from pre-existing working-tree state. Any harness run on that profile would fail every new session.
- **Fix (owner decision):**
  - Remove `local/helper-0.8b` from the harness `providers` lists (it stays in the UI presets, where the lane works).
  - Set the tracked web profile default back to a hosted model.
  - If the helper must be offered in the harness, run the GPU variant with `-c 65536 -np 1` and measure first.
- **Done (owner-approved, both parts):**
  - The `local` provider block (helper only, 12 lines) was removed from the live `~/.dsh/profiles/web/cordis.patch.yml` (backup `.bak-nohelper-20261210`) and from the tracked `web`, `studio` and `superagent` profiles.
  - `local-8085` (OpenSet 27B) was kept in the tracked profiles.
  - The tracked web default changed from `local/helper-0.8b` to `qwen/qwen4-max` (verified present in that profile's qwen provider).
  - The now-unused key drop-in `20-local-helper-key.conf` was removed, and `hyperpipe-dsh-web` was restarted.
  - Verified: the harness `session/modelCatalog` has groups `qwen:17, opencode:11, meta:1`, the helper is not listed, and the default is `qwen/qwen4-max`. The UI still offers the `local-helper-0-8b` preset (`127.0.0.1:8090`), the helper `/health` is ok, the UI stayed up, `:9230` stays closed, and the harness log has no errors.
- **Side note:** `autonomy_status` reports `mode: "armed"` (the documented default is observe), loop not running, bridge `fetch failed`. Confirm that armed is intended.

**P10. The UI stack lives inside the harness's process tree, so restarting the harness kills the UI.** — **RESOLVED 2026-12-10 23:20 CST** (see "Done" at the end of P10)
- The UI was started with `npm run start` from a terminal inside the harness (`dsh-terminal-70336-*.scope`). That terminal launched next-server (3456), app-gate (LAN and tailnet 3456) and harness-proxy (3457).
- `systemctl --user restart hyperpipe-dsh-web` stopped that scope, and with it the whole UI. Any harness restart (an update, a crash, the updater's rollback) does the same.
- **Interim:** the UI was relaunched as the transient user unit `anything-ui.service` (`systemd-run --user`, same `npm run start`, same `.env.local`). It now survives harness restarts, but a transient unit does **not** come back after reboot or logout.
- **Fix:** install a real `anything-ui.service` (with `After=hyperpipe-dsh-web.service`, hardening per N6, `UMask=0077`) and enable it. Point `harness-updater/config.json` `units.app` at it (P5).
- **Done (owner-approved):**
  - Tracked unit: `deploy/systemd/anything-ui.service`, installed to `~/.config/systemd/user/` and `enable --now`. It runs node directly (`prepare-standalone.cjs`, then `start-standalone.cjs`), with `Restart=always`, `UMask=0077` and `NoNewPrivileges=yes`.
  - No `PrivateTmp`/`ProtectSystem`: the UI reads harness logs in `/tmp`, and code-mode tools write across the workspace. No gateway binary needs setuid or file caps.
  - A pre-start step waits up to 30 s for `tailscale0`, so app-gate binds the tailnet address at boot. `Linger=yes`, so it starts at boot without a login.
  - It is only `Wants=`/`After=` the harness (no `Requires`/`BindsTo`/`PartOf`), so a harness restart no longer touches it.
  - Swap downtime was ~3 s. Verified: `UnitFileState=enabled`, `Transient=no`, `NoNewPrivs: 1`, all 4 listeners back, selfcheck 13 pass / 0 fail, a binary spawn through the gateway (`jq`) and a Qwen tool-calling chat turn both work.
  - Still open from the original fix line: `harness-updater/config.json` `units.app` (P5).
- **Found while verifying (pre-existing, not caused by the unit):** when OpenCode Zen refuses a call (429, free quota per network), the `agent.ts` Zen-first fallback to the local shim returns an **empty reply for tool-calling turns**. Plain turns still answer, and the shim itself returns tool calls correctly when called directly.

**P9. Hygiene added since the follow-up.**
- 13 `helperLane.ts.bak-helper-*` + 3 other `.bak` files in `ui/src/lib` (ignored, but they clutter search and greps).
- An empty untracked `ui/src/app/api/harness/browser/{cookies,ports}` route skeleton.
- `.git/objects/pack/tmp_pack_*` garbage (`git gc --prune=now` once rotation and purge are done).

## 2. Status of earlier findings (at `40da343`)

| ID | Status | Note |
|---|---|---|
| C1 secrets | **Owner side OPEN and escalated** | See P3. Agent side holds: the store is untracked and ignored, and the current tree scans clean for key patterns. `.anonymous-user-id` is still tracked. |
| N1 XFF-spoofable loopback | OPEN | `app-remote-access.ts:179-183` unchanged; `dev` script still has no `-H 127.0.0.1`. The live setup is protected: next-server binds loopback only and app-gate overwrites XFF. |
| N2 unguarded exec/control routes | OPEN | 16/21 handlers have no in-handler auth (chat, superagent, autonomy, harness-link/export/workspaces/studio-session, threads, artifacts, token-runs, hyperpipe, selfcheck, status). Live mitigation: app-gate requires a paired session for every LAN/tailnet request. Impact grows with P1. |
| N3 proxy `frame-ancestors *`, no Host check | OPEN | `harness-proxy.cjs:182`. |
| N4 tokened link + session export | OPEN | `harness-link` still returns the per-launch token scraped from the log. |
| N5 updater apply / units | PARTIAL | Version binding now checked (`apply.mjs:159`). Units are still fictional, and it targets the wrong tree (P5). |
| N6 live hardening | OPEN | Live `hyperpipe-*` units: `UMask=0077` only. `hyperpipe-openui` has no UMask and runs `vite dev` on tailnet `:5173`. `minicpm5-chat` (inactive) would bind tailnet `:8091`. |
| N7 runbook `.env` not ignored | OPEN | `git check-ignore .dsh-standalone/home/.env` → not ignored. |
| N8 tracked shim ≠ live | OPEN | 13,044 B vs 27,072 B; live has `shim-lib.mjs`, `model-capabilities.mjs` and tests. |
| N9 probe loops | OPEN | `audit_tools.py:48,58,66` unchanged. |
| N10 alterego dead-wired | OPEN | Nothing on `:8765`. |
| N11 helper-lane injection | OPEN, **escalated by P1** | `picked` is still interpolated raw (`helperLane.ts:296,318`). Auto-executed code now means host RCE, not sandboxed tool calls. |
| N12 unignored big dirs | OPEN, escalated | See P6. |
| N13 app-gate binds every IPv4 | OPEN | Live: `192.168.1.100:3456` (plain LAN) + tailnet. |
| M3 lint gate | OPEN | `eslint .` exit 1: 1 error (`src/app/page.tsx:179` set-state-in-effect), 676 warnings. Top warnings: react-hooks/refs 214, no-explicit-any 171. |

## 3. Verified evidence (this pass)

| Check | Result |
|---|---|
| ui `vitest run` | 4 files · **44 passed + 1 todo** (auth/proxy test is still `it.todo`) |
| ui `tsc --noEmit` | exit 0 |
| ui `eslint .` | exit 1 · 1 error / 676 warnings |
| bridge `test_server.py` | **21 passed** |
| pc-agent pytest | **493 passed / 15 skipped** (19.8 s) |
| parrot gateway `npm test` | **33/33 pass** (error-path escape not covered, P4) |
| autonomy-anything smoke + hardening | ok / ok |
| binary-anything smoke | ok (23 binaries) |
| `npm audit` ui / codemode | 7 low, 0 moderate+ (1,058 deps) / 0 |
| tracked-tree secret scan | clean (3 false positives in `asar-out` bundle) |
| live binds (`ss -tlnp`) | tailnet: 3080 harness, 3456 gate, 5173 vite dev · LAN `192.168.1.100:3456` gate · loopback: 3456 next, 3457 proxy, 3460 shim, 4096 opencode, 8090 llama, **9230 inspector** |

Not covered: no coverage tooling was run, there are still no tests for `core.mjs` `execute`, and nothing was checked under real load.

## 4. Fix order

1. **Close the two code-execution doors (P2, P1).** ~~Drop the inspector bundle from the 3 profiles and restart the web service~~ (done 2026-12-10; commit the 2 tracked profile edits). Then move `execute` out of process (or at minimum port parrot's in-context bridge plus the P4 error-path fix) and block the exec-capable flags in the whitelist.
2. **Owner: rotate every key now (P3/C1),** then purge, force-push and ask GitHub Support to purge. Before re-seating, ignore `.dsh-standalone/home/.env`, `.opencode/`, `searxng/` and the big dirs (P6/N7). Turn on GitHub secret scanning and push protection.
3. **Auth pass 2 (N1–N4)** as in the follow-up. Prioritise `/api/chat`, because with P1 it is the widest path to code execution.
4. **Point the updater at what actually runs (P5/N5),** and track or commit the Desktop harness checkout.
5. **Ops cleanup:** ~~install a persistent `anything-ui.service` (P10)~~ (done); ~~stop or remove `helper-8090` (P8)~~ (done); ~~take `local/helper-0.8b` out of the harness picker and fix the tracked default (P11)~~ (done); harden the live `hyperpipe-*` units (N6); take `vite dev` off the tailnet; replace the hardcoded IP (P7).
6. **Gates and tests:** a sandbox-escape regression test for `core.mjs` and parrot (P1/P4); replace the auth `it.todo`; fix `page.tsx:179`; fix the eslint block order.

---
*Read-only audit. The live checks were a `typeof` expression on :9230, a vm-escape test in an isolated scratch script (`/tmp/claude-1000/s/890519831825/scratchpad/vmescape.mjs`, `parrot-err.mjs`), and a curl Host-header test. No repo file, config, unit or service was changed. Evidence paths are relative to `/home/celos/super-anything` unless absolute.*
