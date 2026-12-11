# Codebase Audit Follow-up — super-anything

Date: 2026-12-10 · Tree: `tree-420ddf9930264e79` · Scope: verification of remediation commit `3388c1b` ("Fixes 1–8 from AUDIT.md") + audit of the four commits since (`0ca1f7f` shim usage, `8d4669e` model catalog, `32f9786` helper lane, `7b37279` helper guards) + hygiene re-check.
Method: 3 parallel sub-audits (ui, ops/deploy/updater, Python/bridge) + lead-owned secrets/new-code/hygiene passes; lead spot-verified every high-impact claim against the files. Read-only: no code, config, unit, or service was modified. Secret values redacted throughout. Prior report: [AUDIT.md](AUDIT.md) (finding IDs C1/H1–H6/M1–M8 referenced below).

## Executive summary

The remediation is **mostly real**: the updater's security gates are fail-closed (with live log proof the integrity gate fired today), the pc-agent shim is genuinely closed (per-boot 256-bit token, strict opt-in, fail-closed rules), secrets are untracked/ignored, and the claimed test suites exist and pass (ui 44, pc-agent 493+35, bridge 21).

But the audit found **four High residuals**, three of them gaps in the auth fix itself:

1. **C1 is only half done.** Rotation + history purge are owner actions and remain pending — every key that touched history is still compromised. Worse, the runbook's re-seating path (§4B) tells the owner to create `.dsh-standalone/home/.env`, claiming it is gitignored; **it is not** (`git check-ignore` rc=1). Following the runbook today creates a committable secret file.
2. **Fix2 guarded 4 of 21 routes.** `/api/chat` — an exec surface equivalent to `/api/tools` (in-process `codemodeExecuteTool`, plus the new helper lane that auto-executes model-drafted code) — has **no in-handler auth**. Same for `/api/superagent` (invoke any bridge tool), `/api/autonomy` (arm + start loop), `/api/harness-link` (returns the **tokened** harness URL), `/api/harness/export` + `workspaces` (enumerate-then-export any session), and threads/artifacts/token-runs CRUD.
3. **The loopback guard is spoofable.** `isLoopbackRequest` trusts the first `X-Forwarded-For` entry; installed Next 16.5.1 uses `??=` (base-server.js:620) and **preserves a client-supplied header**. Production standalone is safe by default (loopback bind + app-gate overwrites XFF), but `npm run dev` binds **all interfaces** with no gate → remote `Host:`+`X-Forwarded-For:` spoof = arbitrary code exec and pairing-link minting.
4. **harness-proxy still relaxes `frame-ancestors` to `*` and has no Host check** → any website can iframe the signed-in harness (:3457) for UI-redress via the INJECT `#sa=` mechanism, and DNS-rebinding makes an attacker page same-origin with it.

Also material: the updater's **standalone-bump path is functionally broken** (installs the lock's old tarball, never the target version) and targets **nonexistent units**; Fix8 hardening is **paper-only** (drop-ins protect uninstalled `dsh-*` units; live `hyperpipe-*` services got nothing); the tracked **shim is a stale mirror** of the live one; the claimed **probe-loop fix was never made**; and the **alterego desktop upstream is dead-wired** (nothing listens on :8765).

Verdict: **second remediation pass needed** — auth coverage + XFF trust + proxy framing first (after the owner's rotation/purge), then updater functionality, live hardening, and wiring. Claim-vs-reality deltas are listed in §4.

## 1. Scorecard — prior findings vs current HEAD (`7b37279`)

| Prior | Status | Evidence / residual |
|---|---|---|
| C1 secrets | **Agent-side FIXED · owner-side OPEN** | Store untracked+ignored+0600; both profiles use `!!js` env refs / `apiKeyEnv`; `ui/.env.local` never in history. Keys still in history (`012b4dd`, `69eb96e`); rotation+purge pending per runbook. `.anonymous-user-id` still tracked; no gitleaks/lefthook hook; runbook §4B `.env` ignore gap (see N7). |
| H1 route auth | **PARTIAL** | Gates verified on tools(POST)/rpc(POST)/config(POST)/document(GET) + strong HMAC session cookie (32-byte 0600 secret, timingSafeEqual, store+expiry, fail-closed). 16 routes proxy-only incl. exec-equivalents (N2); XFF spoof (N1). |
| H2 harness proxy | **PARTIAL** | Loopback default (no HOSTNAME fallback), auth-before-signIn, socket-based loopback, app cookie never forwarded, upstream set-cookie stripped — all verified. `frame-ancestors *` + no Host validation remain (N3). |
| H3 LAN bridge | **PARTIAL** | Tailscale-only **default** (reversible via `TAILSCALE_ONLY=0`/`LAN_BRIDGE_ALL_INTERFACES=1`); TTL 30d verified end-to-end (gate + harness defaults). Still plaintext, no added auth; token-in-URL retained (documented tradeoff, `start-anything-ui.sh:140-158`). |
| H4 updater integrity | **VERIFIED (core) · bug in apply** | check/stage fail-closed integrity (live gate firing: `logs/updater.log` 2026-12-10T10:07:30), pin allowlist + `verify-tag`, fatal fetch, `--frozen-lockfile`, diff-audit **before** build, full-receipt rollback, prune keep-3, disk preflight. Standalone-bump version-binding bug (N8); gates not re-exercised end-to-end post-fix (stale Dec-9 PASS). |
| H5 updater tracking | **FIXED** | 22 files tracked incl. service+timer+line patches; cache/staging/logs/backups ignored; timer honestly **not installed**; README consistent (manual-only). |
| H6 pc-agent shim | **FIXED (caveats)** | `secrets.token_hex(32)` per-boot; `dsh-local-token` gone everywhere; dontAsk only via `PC_BRIDGE_ALLOW_DONTASK=1` (stray FULL_ACCESS/AUTO_APPROVE popped); rules fail-closed with test coverage, enforced even in dontAsk. Caveats: Linux has **no dialog backend** → default mode denies ALL writes (docstring says "ask"); valid-but-empty rules `{}` allows everything; dontask-confirm failure stays dontask (`server.py:677-691`). |
| M1 document roots | **FIXED** | `homedir()` gone; workspace+parent+tmp+`DOCUMENT_ROOTS`; realpath on candidate AND roots (symlink/`..`-safe). Residual TOCTOU (Low). |
| M2 tests | **PARTIAL** | ui vitest 44 pass + 1 todo, tsc exit 0; bridge 21 pass; pc-agent 493+35 pass. **Probe loops NOT fixed** (claim false, §4); loading/not-found boundaries absent; zero auth/proxy tests (proxy-guard test is `it.todo`). |
| M3 quality gates | **PARTIAL/INEFFECTIVE** | react-hooks immutability/set-state-in-effect/exhaustive-deps promoted to error for own code — surfaces 1 real error (`src/app/page.tsx:179`); `no-explicit-any` promotion **overridden by later unscoped warn block** (`eslint.config.mjs:56-63`); `npx eslint .` exits 1 (1 error / 676 warnings). tsconfig exclusions unchanged. |
| M4 systemd hardening | **PAPER-ONLY** | Drop-ins verified in deploy/ for `dsh-*` units that are **not installed**; live `hyperpipe-*` units: UMask=0077 only, no NoNewPrivileges/ProtectSystem/PrivateTmp; `hyperpipe-openui` UMask=0002, tailnet :5173; `minicpm5-chat` (inactive) would bind tailnet :8091 unauthenticated. |
| M5 rollback | **VERIFIED** | Full-receipt gate (selfcheck ok + zero fails + catalog>0 + app/tools), prune keep-3-per-kind, disk preflight, pin-check thaw/refreeze. Failed `staging/<v>/failed-*` trees never pruned (Low). |
| M6 dep pinning | **PARTIAL** | `requirements.lock` = 37 exact pins, matches live freeze, `pip check` clean (no hashes); `requirements.txt` is bounded **ranges**, not `==`; `pywin32; sys_platform=='win32'` ✓; pyprojects ✓. Node 22-vs-24 engines skew persists. |
| M7 junk/counts | **MOSTLY FIXED** | 397 junk files untracked; counts aligned 655/16 (README+theme+map). Residual: big untracked dirs **not ignored** (N12); binaries 17-vs-23 drift documented as deliberate; new "14 vs 17 upstream repos" README/theme mismatch; `asar-out` 6 files/15 MB tracked. |
| M8 config drift | **PARTIAL** | `ui/.env.example` complete (43/43 env names, loopback-safe defaults). Hardcoded `/home/celos` persists in updater config/bins, deploy bins, `start-dsh.sh:8` (points outside tree). `site/build.py` rmtree + unescaped href/title unchanged. |

## 2. New High findings

### N1. Loopback guard spoofable via X-Forwarded-For; dev server binds 0.0.0.0
- `ui/src/lib/app-remote-access.ts:179-183` reads the **first XFF entry**; its comment ("remote caller cannot spoof loopback") is only true behind app-gate. Installed Next 16.5.1: `req.headers['x-forwarded-for'] ??= socket.remoteAddress` (`node_modules/next/dist/server/base-server.js:620`) — a client-supplied header survives.
- `ui/package.json` dev = `next dev --port 3456` with **no `-H`** → all interfaces, no gate. PoC chain: `curl -H 'Host: 127.0.0.1:3456' -H 'X-Forwarded-For: 127.0.0.1'` (no Origin → `proxy.ts:36-38` passes non-browser callers) → `POST /api/tools` = code exec as `celos`; same spoof defeats `remote-access/route.ts:20-24` → pairing-link minting. `HOSTNAME` override in production re-opens it (gate then fails EADDRINUSE, logged only).
- Safe today: `start-standalone.cjs:45` + Electron hardcode loopback; app-gate overwrites XFF (`app-gate.cjs:156,201-207`).
- Fix: dev script `-H 127.0.0.1`; derive loopback from the socket (as harness-proxy already does) or a gate-signed header, never bare XFF.

### N2. Exec/control routes left unguarded by Fix2
- `/api/chat` (no auth): live `.env.local` sets `STUDIO_AGENT_BACKEND=langgraph`; `agent.ts` binds `codemodeExecuteTool` → in-process `executeCode` — the same primitive Fix2 gated on `/api/tools`. The new **helper lane auto-executes model-drafted code** (up to 2 retries) with no approval step. Also burns API credits.
- `/api/superagent` POST `action=call` invokes **any** bridge tool (`route.ts:202-213`), plus dispatch/pause/set_eval_mode; `/api/autonomy` POST `set_mode armed` / `start_loop` / `add_goal` (`route.ts:71-95`). No handler auth on either.
- Fix: `isAuthorizedApiRequest` in every mutating handler (chat, superagent, autonomy, threads, artifacts, token-runs, harness-link/export/workspaces/studio-session); make studio-session a POST.

### N3. harness-proxy: `frame-ancestors *` + no Host validation
- `scripts/harness-proxy.cjs:157` rewrites CSP to `frame-ancestors *`; no Host/Origin check anywhere in the proxy. Loopback-socket trust means any website in the local browser can iframe `http://127.0.0.1:3457` (signed-in harness renders; INJECT script :140-150 executes attacker-chosen `#sa=` click sequences → blind UI-redress). DNS-rebinding (attacker.com → 127.0.0.1) makes the attacker page **same-origin** with :3457 → full read of the signed-in harness. `proxy.ts` protects :3456, not :3457.
- `next.config.ts:32-33` says the proxy opens in a new tab, not an iframe → `frame-ancestors 'none'` (or Studio origins only) + a Host allowlist.

### N4. Tokened URL + session export leaks
- `/api/harness-link` GET returns the **tokened** harness URL to any caller (`route.ts:51-62`).
- `/api/harness/export` signs in server-side and exports **any session by id** with no auth (`route.ts:20-45,145-152`); `/api/harness/workspaces` enumerates sessionIds+paths+home (`route.ts:52-77`) → enumerate-then-export chain. (ui-audit severity Medium; elevated here because the token leak defeats H3's token hygiene.)
- Threads/artifacts full CRUD + token-runs DELETE (history wipe) are proxy-only → chat-history read/destroy by any non-browser caller when exposed.

## 3. New Medium / Low findings

**Medium**
- **N5. Updater apply inoperable as configured** (ops): `installStandalone(ver)` reads the lock's *current* entry and installs `entry.resolved` without checking `entry.version === ver` (`apply.mjs:55-65`) → bump always installs the old tarball → forced rollback; integrity receipt at :155-156 is existence-only, not bound to the install; failed install mutates live manifests without restore (`standaloneBumped` set only on success). Fail-closed overall, but the claimed integrity-verified bump is broken and untested. Config targets nonexistent `anything-*` units + dead `appUrl 127.0.0.1:3456` (`config.json:6-8`).
- **N6. Live hardening gap** (ops): see M4 row. The entire deploy/remote-access stack (7777/3456-gate/39949/9401) is not running; the live stack is `hyperpipe-*` on the Desktop checkout with no hardening. `hyperpipe-openui` (UMask=0002, tailnet :5173) and inactive `minicpm5-chat` (tailnet :8091, no auth) are the weakest live surfaces.
- **N7. Runbook seating gap** (lead): `SECURITY-ROTATION-RUNBOOK.md` §4B instructs the owner to seat the rotated DeepSeek key in `.dsh-standalone/home/.env` "already covered by the home history exclusions" — **not gitignored today** (file absent). Add `.dsh-standalone/home/.env` to `.gitignore` *before* the owner follows the runbook. Until seated, subagent claude-code/codex env refs resolve to `''` (fail-closed by design).
- **N8. Tracked shim ≠ live shim** (lead): `opencode-shim/shim.mjs` (13 KB, tracked) vs live Desktop copy (27 KB + `shim-lib.mjs`, `model-capabilities.mjs`, tests): live has image path, `tool_choice`, client-abort propagation, retry-safety, `UNAVAILABLE_MODELS` filter; tracked copy lacks all of it and still offers dead models (tinsel/tidepool/flint-40b). Commit `0ca1f7f`'s "mirrored … identically" holds only for the usage-chunk hunk (present in both ✓). Drift = wrong-copy edit risk + stale contract.
- **N9. Probe-loop claim false** (py): `audit_tools.py:48,56-58,66` still DEVNULL stderr, blocking `readline()` past the 40 s deadline, `kill()` without `wait()`/tree-kill; `verify_all.py`/`probe_pcagent.py`/`probe_alterego.py` same. The commit's 43-line change was manifest migration, not loop hardening.
- **N10. alterego dead-wired** (py): manifest → `pc-bridge-remote-stdio.py` → `127.0.0.1:8765`; nothing listens, no unit/script starts it; the fixed per-boot shim is referenced by no live config. Fails honestly (exit 1), but desktop capability is unreachable. `seed_token()` revokes all static paired tokens each boot — incompatible with the remote shim's static `bridge-token` if ever wired together.
- **N11. Helper-lane injection surface** (lead): tool descriptions from upstream catalogs flow into the 0.8B DRAFT prompt whose output is **auto-executed** in the gateway — an indirect prompt-injection → code-exec path (mitigated by gateway sandbox + binary whitelist + N2 auth once fixed). `picked` is interpolated raw into a JS string literal (`helperLane.ts:296,318`) — catalog-trusted today, but `JSON.stringify(picked)` is the safe form. `new Function()` at :306 is **parse-only, never invoked** (acceptable; note it breaks the prior "no Function in ui/src" clean-check).
- **N12. `git add -A` hazard persists** (lead): `.gitignore` comment claims nested repos are excluded but has no entries: `models/` 6.3 G, `hyperpipe-dsh/` 4.0 G, `tools/` 1.5 G, `openset-llm/` 419 M, `.opencode/` 260 M, `.venv-pcagent/` 99 M, `searxng/`, `.pytest_cache/` — all untracked **and unignored**.
- **N13. app-gate binds all non-loopback IPv4** (ops): :3456 plaintext on plain LAN too; "Tailscale-only by default" covers only the :7777 bridge. Pairing gate mitigates.

**Low**
- Zen-first middleware (`agent.ts`): module-global `zenSkipUntil` shared across all sessions; mid-stream `fetch failed` matches the cooldown regex → shim fallback can double-emit a partial reply; OpenCode picks now send prompts to hosted Zen **by default** (data-flow/consent note, intentional per commit).
- Helper graph: empty `rawResult` marked `status:"error"`; SUMMARIZE output discarded when OpenUI present (wasted call); `requiresKey` in `synthesizePreset` is inert metadata (no consumer).
- Dead `APP_SESSION_TTL_MS = 365d` (`app-remote-access.ts:25`, unused) + stale deploy README "harness 365d" (actual default 30).
- `dsh-lan-bridge:76` CGNAT fallback matches any `100.*`, not 100.64/10.
- rpc method regex permits `../` → same-origin path escape on the harness (`rpc/route.ts:28`, `harnessRpc.ts:48`); origin fixed, no cross-host SSRF.
- Harness URL/token scraped from **world-writable** `/tmp/dsh-web.log` etc. (`harnessRpc.ts:8-26`, harness-link, harness-proxy) → local unprivileged user can plant a log line and redirect harness traffic (phishing/MITM).
- pc-agent shim: `PC_BRIDGE_HOST` not pinned to loopback (inherited override could widen bind; token still required), child stderr DEVNULL, no process-group cleanup; Linux dontask startup-confirm can never succeed yet stays dontask on failure (docstring drift).
- Stale helpers hardcode deleted scratch paths (`patch_config.py:2`, `probe_pcagent.py:2`); `alterego-stdio.py` targets a deleted mock server (default token "secret", mock-only).
- Updater: failed `staging/*` trees never pruned; stale pre-fix `prove_verdict: PASS`; `verify-tag`-passing annotated tags bypass the pin allowlist (trust = owner keyring — acceptable, README nuance).
- eslint: 1 error `src/app/page.tsx:179` (set-state-in-effect) + block-order override (M3); no loading/not-found boundaries; `.env.example` HARNESS_PROXY_HOST "falls back to HOSTNAME" comment contradicts code.
- `x.json:85` bearer confirmed the **public** X web-app bearer (not account-scoped) — informational; `.anonymous-user-id` still tracked; `asar-out` 15 MB extracted bundles tracked; README "14 upstream repos" vs theme docs "17"; `chat/route.ts.bak-helper-*` leftover (ignored, harmless).
- Working tree: uncommitted web-profile change (default model → `helper-0.8b`, new `meta` provider) + tracked runtime storages (`schedule.json`, `workspace.json`) churn — commit or revert; consider untracking runtime state.

## 4. Claim-vs-reality deltas in commit `3388c1b` / `0ca1f7f`

| Claim | Reality |
|---|---|
| Fix7 "bridge py tests 21 pass" + probe fixes implied by M2 remediation | Tests real (21 pass); **probe loops untouched** (N9). |
| Fix7 "eslint promotion own-code" | react-hooks rules promoted ✓; `no-explicit-any` promotion **ineffective** (later unscoped warn block); lint now exits 1. |
| Fix7 "error boundaries" | Only `error.tsx` + `global-error.tsx`; no loading/not-found anywhere. |
| Fix8 "systemd drop-ins" | Tracked ✓ but **zero live effect** (units not installed; live stack unprotected). |
| Fix5 "integrity-verified standalone bump" | Existence-only receipt + version-binding bug → bump can never succeed (N5). |
| `0ca1f7f` "mirrored … identically" | Only the usage-chunk hunk matches; copies diverge heavily (N8). |
| Fix4 "approval dialogs preserved by default" | On Linux there is no dialog backend: default mode **denies all writes** (safe, but not "ask"). |

## 5. Verified test/build evidence (this pass)

- ui: `tsc --noEmit` exit 0 · `vitest run` 4 files, **44 passed + 1 todo** (appStorage 25, llm-config 7+1todo, chat 6, helperLane 7) · `eslint .` exit 1 (1 error / 676 warnings).
- pc-agent: **493 passed / 15 skipped** (20.9 s, `.venv-pcagent` pytest 9.2.0) + **35 passed** root-level files outside testpaths; bridge `test_server.py` **21 passed** (0.04 s); `pip check` clean; freeze == requirements.lock.
- Updater: integrity gate **fired live** 2026-12-10T10:07:30 (CHECK FAILED → retry passed). stage/prove/apply **not** re-exercised post-fix (stale Dec-9 PASS).
- Commit-claimed but not re-run here: parrot 33p, npm audit 7 low/0 high+, ui build OK.
- Live binds (`ss -tlnp`): 3080 + 5173 tailnet plaintext; 8090/4096/3460 loopback; nothing on 7777/3456/39949/9401/8765.

## 6. Prioritized fix order

1. **Owner: rotate + purge (C1)** per runbook — but first add `.dsh-standalone/home/.env` to `.gitignore` (N7) so re-seating can't commit the new key; untrack `.anonymous-user-id`; add a gitleaks pre-commit hook.
2. **Auth pass 2 (N1, N2, N4)**: `isAuthorizedApiRequest` in chat/superagent/autonomy/harness-link/export/workspaces/threads/artifacts/token-runs; socket-based (or gate-signed) loopback instead of bare XFF; dev script `-H 127.0.0.1`; studio-session → POST.
3. **harness-proxy (N3)**: Host allowlist + `frame-ancestors 'none'`/Studio-only.
4. **Updater (N5)**: bind `installStandalone` to the target version + verify integrity against the installed tarball; restore manifests on failed install; point config at real units/URL (or install them); re-run stage→prove→apply end-to-end; prune failed staging trees.
5. **Live hardening (N6)**: drop-ins for the `hyperpipe-*` units actually running (NoNewPrivileges, ProtectSystem=strict, PrivateTmp, UMask=0077); fix openui UMask; decide minicpm5-chat bind/auth.
6. **Wiring (N8, N9, N10)**: sync the tracked shim with the live copy (or track the live one + its tests); fix probe loops for real (selectors/deadline, killpg+wait, stderr capture); repair alterego wiring (start the server or repoint the manifest at the per-boot shim).
7. **Gates/tests**: eslint block-order fix + `page.tsx:179`; loading/not-found boundaries; real auth/proxy tests (replace the `it.todo`); helper-lane hardening (`JSON.stringify(picked)`, treat catalog descriptions as untrusted).
8. **Hygiene (N12 + M7/M8 residuals)**: ignore the big untracked dirs; reconcile 14-vs-17 upstream counts and binaries 17-vs-23; dedupe updater cache (3×375 M + 487 M bare); commit-or-revert the WT profile change; consider untracking runtime storages.

---
*Read-only audit — no code, config, units, or services were modified; this report and a pointer in AUDIT.md are the only writes. Sub-audits: ui-audit, ops-audit, py-audit; secrets/new-code/hygiene by lead. Evidence paths relative to `/home/celos/super-anything` unless absolute.*
