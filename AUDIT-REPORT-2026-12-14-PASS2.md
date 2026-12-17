# Hyperpipe Monorepo — Codebase Audit (Pass 2)

**Date:** 2026-12-14 (evening) · **Auditor:** lead + 5 read-only verifier subagents · **Scope:** `/home/celos/hyperpipe-monorepo` @ `7dd15462f`
**Prerequisite:** `AUDIT-REPORT-2026-12-14.md`, `audit-check.mjs`

## 1. Method and scope

Read-only re-audit of the tracked application code and deployment configuration:
`ste-converter/`, `plugins/ste-compressor/`, `opencode-shim/`, `ste/`, `tools/`,
`openui-standalone/` custom build/lane code, `hyperpipe-dsh-harness/` local layers and profiles,
`hyperpipe-dsh-docs/`, `super-anything/` own code, receipts/docs, and live service/listener state.

Verification subagents: ste-audit, shim-audit, openui-audit, sa-audit, dsh-audit. Every decisive
finding below was checked by the lead against path:line evidence or reproduced directly.

**Side effect disclosed:** during a live read-only probe of `super-anything/ui/scripts/app-gate.cjs`,
a malformed `/pair/%E0%A4%A` request reproduced a crash of the tailnet gate child (N15). The lead
restarted `anything-ui.service` to restore the pre-audit listener on `100.87.170.35:3456`; no other
service was changed. No source file was modified in this pass except this report.

**Current tree state:** only untracked path is `.tmp-openui-probe/` (2 MB; duplicates the telemetry
bundle, not git-ignored). Default `node` is v18.19.1; service/tests requiring newer Node use
`/home/celos/.nvm/versions/node/v22.23.5/bin/node` or v24.22.3.

## 2. Executive summary

The previous audit's four carried findings are still open and were independently re-verified:
**R1** telemetry-bearing OpenUI bundle tracked at HEAD, **R2** credential history on pushed
`origin/main`, **R3** tailnet host hard-coded in the DSH web unit, **R4** shim bearer gate dormant in
the live service. The new pass found several additional high-severity defects that the prior report
missed, including a deterministic stack overflow in the STE converter, pre-protection corruption of
paths/code by the STE compressor, a broken CI Python job caused by a merge deleting the sidecar test
suite, and a latent unauthenticated OpenUI harness lane reachable through a SvelteKit dev-server CSRF
bypass.

### 2.1 Findings table

| ID | Severity | Status | Finding |
|----|----------|--------|---------|
| R1 | **High** | OPEN (regression) | Monorepo OpenUI bundle re-introduces PostHog key + cloudfront host; served via `OpenUIFence.tsx`; CSS also drifted |
| R2 | **High** | OPEN (owner) | Credential-bearing blobs still ancestry of pushed `origin/main`; no rotation receipt |
| R3 | Medium | OPEN | `hyperpipe-dsh-web.service` hard-codes `--host 100.87.170.35`; unit disabled/inactive |
| R4 | Medium | OPEN | Live `:3460` shim (super-anything copy) has no `OPENCODE_API_KEY`; gate dormant; no HTTP test |
| R5 | Medium | PARTIAL | STE prose digit-dedup, leading-path capitalization, numbers-only guard skip, synonym meaning edits, untracked block drop |
| N1 | **High** | OPEN | STE `capWords()` infinite recursion → stack overflow on ordinary long `because` clauses |
| N2 | **High** | OPEN | STE plugin pre-applies `wordsToNumerals` to raw text before protection/chunking; corrupts paths/code/structured lines |
| N3 | **High (latent)** | OPEN | OpenUI studio runs `vite dev`; SvelteKit CSRF check skipped in dev + unauthenticated fail-open harness lane when `OPENUI_ENABLE_HARNESS=1` → drive-by codemode agent invocation |
| N4 | **High** | OPEN | DSH CI Python job deterministically fails: merge `350581526` deleted `services/hyperpipe-mcp3/tests/test_full_harness_v03.py` |
| N5 | **High (latent)** | OPEN | Parrot native catalog exposes shells/interpreters (`bash`, `python3`, `node`, `env`, `skarn`…) → arbitrary host code execution and scope-gate bypass |
| N6 | Medium | OPEN | `audit-check.mjs` has mixed/inverted polarity: several open bugs are reported as `PASS` |
| N7 | Medium | OPEN | Live service/launcher drift: duplicate stacks, failed `hyperpipe-opencode`, `start-app.sh` aborts; deployed STE config differs from repo |
| N8 | Medium | OPEN | `dsh-deepai-token.service` exits 3 repeatedly; stale transport port/token; watchdog skipped and masks stale state |
| N9 | Medium | OPEN | DSH §4.2 gate `edit_verify_speedup` deterministically fails (1.45x vs 2.0x); exemption lost in merge; missing-sidecar exit 3 unreachable |
| N10 | Medium | OPEN | STE preset patch added by `be6a317a2` is not wired into bundle manifest nor published (`files`) |
| N11 | Medium | OPEN | `ui-artifacts`: missing runtime `schemastery` dependency; duplicate record IDs; zero tests; stores files under unignored `artifacts/` |
| N12 | Medium | OPEN | OpenUI server routes: autofix "dev-only" guard always true under `vite dev`; export XSS/500; predictable shared harness session IDs; unauthenticated share writes into tracked dir |
| N13 | Medium | OPEN | super-anything: codemode scope gate fail-open/parsing gaps; relay injects bearer on unauthenticated loopback; secret env inherited by upstreams; secret-scan fail-open; updater accepts any signed tag |
| N14 | Medium | OPEN | `/api/harness/document` exposes all of `/tmp`, including scrapeable harness launch-token log |
| N15 | Medium | OPEN | `app-gate.cjs` crashes on malformed `/pair/` URL (live reproduced; gate has no respawn) |
| N16 | Medium | OPEN | STE converter residuals: multi-line `Cause` breaks template/idempotence; indented code/fenced whitespace altered; substitution chain breaks idempotence |
| N17 | Low–Med | OPEN | `mask-secret.mjs` leaks content on marker-prefixed lines and trailing comments in certain branches |
| N18 | Low | OPEN | Stale docs/scripts/receipts/build tooling: preflight/start-dsh missing paths; codemode README/manifest stale; Brave docs/controller; tsconfig-path gate; bundle rebuild unrunnable without pnpm/node_modules and no telemetry assertion |

## 3. Prior findings re-verified

### R1 — Telemetry-bearing OpenUI bundle tracked at HEAD (HIGH, regression)
- `hyperpipe-dsh-harness/apps/web/public/openui/openui-bundle.min.js`: 1,968,642 B, sha256
  `94f220cd…037bce5c`, identical to HEAD; telemetry hits `phc_=1`, `posthog=2`, `cloudfront=1`.
  It is actively loaded by `packages/client/ui-chat/src/client/fence/OpenUIFence.tsx:83-92`.
- Both JS and CSS were replaced at 15:14 (CSS sha256 `214ab12f…` vs receipt's clean
  `04822dba…`). `receipts/openui-secure.md:10,46-49` inspected only the Desktop copy
  (`aeac49fe…`, clean), not this repo copy.
- The tracking commit is `350581526`; before it (`350581526^1`) the blob was clean `aeac49fe…`.
- Build script `openui-standalone/examples/app-frameworks/svelte/build-openui-bundle.sh` cannot run
  in this checkout: no `svelte/node_modules`, and the script pins v24 PATH where `pnpm` is absent
  (v22 has pnpm 12.28.0). It also has no post-build telemetry assertion. Recommended fix: restore the
  clean Desktop bundle (`aeac49fe…`) or install deps/adjust PATH, then add a
  `grep -qiE 'phc_|cloudfront' && exit 1` gate.

### R2 — Credential history still on pushed `origin/main` (HIGH, owner)
- `git merge-base --is-ancestor 69eb96e origin/main` → exit 0; same for `012b4dd`.
  Historical blobs contain credential keys (values not printed). No rotation receipt exists in either
  `receipts/` or `super-anything/receipts/`. `.credentials.yaml` is absent from the current tree and
  ignored (`super-anything/.gitignore:48`), but history remains. This cannot be closed from the agent
  side.

### R3 — Tailnet `--host` in DSH web unit (Medium)
- `~/.config/systemd/user/hyperpipe-dsh-web.service:12`:
  `web --host 100.87.170.35 --port 3080`, unit disabled/inactive, no `:3080` listener.
- Related: root `start-app.sh:14,18` waits on/opens `127.0.0.1:3080`, which cannot work if the unit
  binds only the tailnet IP.

### R4 — Shim inbound auth dormant in live deployment (Medium)
- Code gate is correct (`opencode-shim/shim.mjs:510`, `shim-lib.mjs:346` fail-closed sha256 +
  `timingSafeEqual`, Host check `shim.mjs:503`).
- Live `:3460` is `/home/celos/super-anything/opencode-shim/shim.mjs` via
  `anything-opencode-shim.service`; its environment has `MODEL_API_KEY` but **no**
  `OPENCODE_API_KEY`. Unauthenticated POST was admitted to upstream/validation (400/415, not 401).
- The key is seated only in the dead duplicate `hyperpipe-opencode-shim` drop-in
  (`envfile.conf` pointing at Desktop `.env`); that unit is inactive and its required
  `hyperpipe-opencode` fails on port 4096. No HTTP-layer test exists.

### R5 — STE compressor residuals (Medium)
Verified with live engine:
- Prose digit-dedup `ste-converter/converter.mjs:327` collapses distinct numbered rows.
- Line-initial capitalization `converter.mjs:218`: `ste/FINAL-REPORT.md …` → `Ste/FINAL-REPORT.md …`.
- Numbers-only guards `plugins/ste-compressor/index.mjs:218,240`; preserved-check skipped on truncation.
- Semantic synonym edits `substitutions.json:137,10`: `The details…` → `The facts…`;
  `as a matter of fact, it failed.` → `It failed.`
- `summarize` of long `git status` drops the `Untracked files:` block to a count.

## 4. New high-severity findings

### N1 — `capWords()` stack overflow on ordinary prose (HIGH)
`ste-converter/converter.mjs:185-194`. When the clause after `because` still exceeds the word cap
after adding `"This is because "`, the recursion re-prepends that prefix indefinitely.
Reproduced:
```
convert('It failed because ' + 'alpha '.repeat(25).trim() + '.')
→ RangeError: Maximum call stack size exceeded
```
`summarize()` and the CLI also crash; the plugin catches exceptions and fail-opens, but direct
converter/helper callers do not. Fix: bound recursion / shorten from the other side instead of
recurse with the same prefix.

### N2 — Plugin corrupts paths and code before protection (HIGH)
`plugins/ste-compressor/index.mjs:197` runs `const converted = wordsToNumerals(text)` on the raw
input before fences/structured-line/path protection. `converter.mjs:224-225` protects first, so this
is a plugin-only defect. Reproduced on a filler-padded fixture: accepted replacement changed
`/srv/one/two/three.txt` → `/srv/1/2/3.txt`, `RETRIES=one` → `RETRIES=1`, `service three start` →
`service 3 start`, `src/one/app.js` → `src/1/app.js`. The original spills intact, but the model sees
corrupted text. Fix: remove the pre-pass or apply numeralization inside the converter's protected
prose path.

### N3 — Latent unauthenticated OpenUI harness lane + dev CSRF bypass (HIGH latent)
- `openui-standalone/start-openui.sh:90,92` always runs `vite dev` (dev server, not preview/build).
- Pinned `@sveltejs/kit@2.70.3`: `respond.js:73` wraps the CSRF origin check in
  `if (!__SVELTEKIT_DEV__)`, so the check is skipped in dev.
- `src/routes/api/chat/+server.ts:416` calls `request.json()` with no content-type/origin check;
  `api/chat/+server.ts:427-441` enables the harness lane when `OPENUI_ENABLE_HARNESS=1` and
  `harnessTokenGate` fail-opens when `OPENUI_LANE_TOKEN` is unset.
- Systemd drop-in sets `OPENUI_ENABLE_HARNESS=1`; no lane token is seated.
- `src/lib/server/harness.ts:350-370` spawns the DSH SDK child in `codemode` profile with
  `mcp__parrot__search/execute`. Consequently a running studio (currently disabled/not listening on
  `:5173`) could be driven by a cross-origin browser page to invoke agent/code execution.
- Fix: never run dev server for deployment; seat `OPENUI_LANE_TOKEN` and fail closed; add request
  origin/content-type checks; disable harness lane unless explicitly needed.

### N4 — DSH CI Python sidecar job deterministically fails (HIGH)
`hyperpipe-dsh-harness/.github/workflows/hyperpipe-gates.yml:55-66` requires
`test_full_harness_v03.py`. The file exists in `350581526^1` and `e1fcbb332` but was deleted in merge
`350581526` (`git show --stat 350581526` shows 493 deletions). Current tree has 0 copies in
`services/hyperpipe-mcp3`. The workflow exits 1; it also never runs `verify_vendored.py` or
`install.sh --check`. Fix: restore the suite from `e1fcbb332` (or re-vendor it) and add provenance
checks to CI.

### N5 — Parrot native catalog allows shell/arbitrary execution and scope bypass (HIGH latent)
- `super-anything/parrot/catalog-compact.json` contains 5,333 binaries including `/usr/bin/bash`,
  `sh`, `python3`, `node`, `perl`, `env`, `curl`, `rm`, `ssh`.
- `Sandbox` allows any API where `nativeRunner.has(name)` (`sandbox.mjs:110`) and
  `NativeRunner.has` returns true for every catalog entry (`native.mjs:446`). Shells/interpreters
  are not in `ACTIVE_TOOLS` (`native.mjs:21-36`) and `execEscape` only covers 7 binaries
  (`exec-escape.mjs:11-31`), so no scope/escape check applies.
- `gateway.mjs:62-65` advertises every catalog entry callable; `install.sh:59` enables the native
  catalog. Pure probe from the subagent: `NativeRunner.run('bash', ['-c', ...])` executed and returned
  exit 0; scope parser returned no targets for shell-wrapped commands.
- `:8091` is not listening now, but this is a live host-compromise path if the gateway is started.
  Fix: deny-by-default allowlist, exclude shells/interpreters/file/network generalists unless
  explicitly confined, and require OS confinement + recursive scope checking.

## 5. Medium findings

### N6 — `audit-check.mjs` mixed polarity misreports open bugs as PASS
The `check(id, severity, ok, detail)` helper treats `ok=true` as PASS, but several checks pass a
condition meaning "the bug exists":
- `H1.prose-digit-dedup` line 34 passes when `replace(/\\d+/g, '#')` is present.
- `H1.line-initial-case` line 41 passes when the capitalization bug code is present.
- `H1.guard-skip-on-overflow` line 54 passes when the skip exists.
- `M3.shim-http-tests` line 88 passes when the test file is missing.
Meanwhile `H1.spill-fail-closed` and `M3.shim-code-gate` pass on good conditions. The script reported
"8/12 checks pass; HIGH/MED failures: 2" while 4+ known open defects exist. Invert the bug-presence
checks (or rename to `defect`) and include the new findings.

### N7 — Live deployment drift and broken launcher
- Active `anything-opencode.service` owns `:4096` and `anything-opencode-shim.service` owns `:3460`;
  `hyperpipe-opencode.service` failed (exit 1, port 4096 in use) after 128 restarts, and
  `hyperpipe-opencode-shim.service` failed with EADDRINUSE 3460. All `hyperpipe-*` units are
  disabled/inactive.
- Root `start-app.sh:7-10` uses `set -e` and starts `hyperpipe-opencode` first; it aborts before
  starting DSH web/openui or opening `:3080`. `Hyperpipe-DSH.desktop:4` invokes the Desktop copy of
  `start-app.sh`, not this repo copy.
- Deployed `/home/celos/Desktop/hyperpipe-dsh-app/plugins/ste-compressor/index.mjs` is **dirty** in
  the Desktop repo and differs from the monorepo: `thresholdChars: 12000` (repo 4000),
  `skipTools: ['read','codemode_execute']`, `maxFacts: 48` (repo 24) — an uncommitted
  "STE-lite 2026-12-12" tuning not present in the audited monorepo. Similarly the live shim is the
  super-anything copy adding `SHIM_PORT`/`SHIM_UPSTREAM`; repo tests cover a different file.
- Current live DSH GUI is at `:7788` (`super-anything/hyperpipe-dsh/deepseek-harness` via
  `anything-harness-bridge`), not the monorepo's 3080/5173 stack.
- Fix: choose one canonical stack/unit set, commit the deployed STE tuning into the repo, align paths
  and launcher error handling, and make launcher service starts tolerant/ordered.

### N8 — `dsh-deepai-token.service` fails and transport state is stale
- `dsh-deepai-token.timer` runs every 5 min; recent runs at 18:08/18:13/18:18 exit 3 with
  "needs root to read the app's memory and passwordless sudo is unavailable".
- `~/.local/bin/dsh-deepai-token-refresh:377-380` checks `sudo -n true` while discarding stderr;
  the service has been restarted by an app restart and the stored transport port/token are stale
  (`.deepai-transport.json` still points at old port while actual DeepAI server listens elsewhere).
  `ExecStartPost` watchdog is skipped because exit 3 is not in `SuccessExitStatus=0 2`; watchdog also
  reads the stale port and returns "nothing listening" as success. Fix: repair privilege path,
  surface stderr, discover actual transport port, fail loudly on stale state.

### N9 — DSH §4.2 gates deterministically fail `edit_verify_speedup`
`hyperpipe-dsh-harness/scripts/hyperpipe_gates.py:433-454,856` targets ≥2.0x for a check whose
measured ceiling is ~1.45x; commit `350581526` reverted the previously authorized
`REVIEW_EXEMPTIONS` block. Reproduced report: 9 passed, 1 failed (`edit_verify_speedup`, 1.45x).
Also missing-sidecar exit code 3 is unreachable because `UNMEASURED` returns 2 first
(`hyperpipe_gates.py:941-947`). Fix: restore exemption or adjust target, and fix exit ordering.

### N10 — STE preset is inert/unpublished
`packages/bundle/web-app/presets/ste.patch.yml` exists (from `be6a317a2`), but
`packages/bundle/web-app/package.json:38-41` `files` omits it and `:52-56` `dsh.bundle.patch` omits
`./presets/ste.patch.yml`; grep finds no other reference to `preset-ste`. Fix: add to manifest/files,
add a composition test/snapshot.

### N11 — `ui-artifacts` defects
- `packages/client/ui-artifacts/package.json` lists `@deepseek-ai/schemastery` only in
  `devDependencies`, but `src/index.ts:12` imports it at runtime. `verify-package-dependencies`
  reports a violation; published consumers would not resolve it.
- Duplicate IDs: `collect.ts:136,171` uses `sha256.slice(0,12) + savedAt.getTime()`; two different
  paths with identical bytes in one turn get identical IDs (dedup key includes path), so the second
  row in the UI opens the first file's bytes and duplicates React keys (`ArtifactsTab.tsx:66,71`).
- Zero tests/real-composition tests despite default enablement (`cordis.patch.yml:447-448`).
- Default root is `cwd()/artifacts` (`index.ts:37-38,122`), not ignored by `.gitignore` (only
  `.artifacts/` is ignored); copies arbitrary workspace files without secret/dotfile exclusions or
  restrictive modes.

### N12 — OpenUI API security gaps
- `api/autofix/+server.ts:5,11` has `if (!dev) throw 404`, but the launcher always runs `vite dev`,
  so the guard is always true; POST accepts arbitrary bodies and uses paid `THESYS_API_KEY`. Other
  chat lanes and share/export/diff routes have no auth/body limits/rate limits.
- `api/export/+server.ts:46-47,63` casts unvalidated `prov.corrections`/`prov.race`; `race.a` and
  `race.b` are interpolated without `esc()` → HTML injection in downloaded report (and bad types
  can 500).
- `lib/server/harness.ts:157-163` derives persistent session ID solely from sha256 of the first user
  message → different conversations with the same opener share state, IDs guessable.
- POST `/api/share` writes unauthenticated up to 2 MB into the git-tracked
  `data/shares/<id>.json` directory; traversal is guarded, IDs are random (96-bit), but legacy
  6-char IDs are accepted and disk can fill. Client rendering interpolates model-controlled
  `props.color` in `Text.svelte:38-43` / `Title.svelte:26-28` into inline styles (CSS injection,
  no script).

### N13 — super-anything hardening gaps
- **Scope gate fail-open** (`.mcp-cli-bridge/codemode/scope.mjs:18,109-140,194-221`): targeted
  tools with no extractable target allow regardless of engagement; bare hostnames missed;
  `NETWORK_BINARIES` omits `skarn` and `anthropic-api`; `--script=...` and option-value-before-
  subcommand bypasses `exec-escape.mjs:43-47`.
- **DeepAI relay** (`deploy/remote-access/bin/dsh-deepai-relay:12-27,48-89`): unauthenticated
  loopback listener injects the bearer token into upstream requests; no Host/Origin check; not
  currently listening.
- **Secret environment inheritance** (`repos/binary-anything/src/run.mjs:19-23`,
  `.mcp-cli-bridge/codemode/binbridge.mjs:50`, `core.mjs:374-375,389-393`): spawned upstreams inherit
  full `process.env`, including provider keys from `.env.local`; manifests include `skarn` and
  `anthropic-api`. Parrot's scrub is better but not used here.
- **Secret-scan fail-open** (`scripts/secret-scan.sh:9-25`, `credential-debt.sh:7-14`): both derive
  git toplevel `/home/celos/hyperpipe-monorepo` and look for `scripts/secret-patterns.txt`; missing
  pattern file returns exit 0. Skip-pattern bug applies to content lines, not paths; patterns miss
  unquoted YAML values; credential-debt scans only tracked `*.json` not `.credentials.yaml`.
- **Updater** (`harness-updater/stage.mjs:66-82`, `config.json:23-29`, `apply.mjs:180-193`): accepts
  any annotated tag passing `git verify-tag` with no pinned signer fingerprint; tags bypass pinned
  commit allowlist. Tarball verification/cache has local TOCTOU and no download size cap
  (`lib.mjs:188-200`, `apply.mjs:78-101,209-213`).
- **Low**: `.env.local` API-key write default mode before chmod + newline injection
  (`ui/src/lib/llm-config.ts:849-850`, `api/config/route.ts:136-157`); GET `/api/config`/`/api/tools`
  no in-handler auth and config triggers live probes; runbook lacks launch-token rotation item.

### N14 — `/api/harness/document` exposes all of `/tmp`
`super-anything/ui/src/app/api/harness/document/route.ts:36-40,90-104` includes `tmpdir()` in allowed
roots. The harness launch line with `?token=...` is scraped from `/tmp/claude-1000/dsh-web.log` /
`/tmp/dsh-web.log` (`harnessRpc.ts:9-11`, `harness-proxy.cjs:44`); `harness-link/route.ts:22-31`
strips the token, but the document route can still read the raw log (when present) and other
`/tmp` files. Fix: restrict to `/tmp/studio-doc-preview` and deny logs/symlinks.

### N15 — Malformed `/pair/` URL crashes tailnet gate (live reproduced)
`super-anything/ui/scripts/app-gate.cjs:180` calls unguarded `decodeURIComponent(...)`. A request to
`/pair/%E0%A4%A` throws `URIError` and kills the gate child; `start-standalone.cjs:53-63` spawns it
unref'd with no respawn, so tailnet remote access stays down until `anything-ui.service` restarts.
Reproduced live 18:22:40 CST and restored by the lead. Fix: try/catch decode, treat malformed token
as invalid/403, and supervise the gate child.

### N16 — Further STE converter defects
- **Multi-line Cause breaks template/idempotence** (`converter.mjs:343-347,261,361`): long prose
  cause converted to multiple lines, so `SUMMARY_RE` fails on re-summarize and `runJob('COMPRESS')`
  misses `Warnings/Open tasks`; `mergeSummaries` returns null for such causes.
- **Verbatim gaps** (`converter.mjs:90-115,233,254,276,321-325`): indented code lines are not
  recognized as structured (`    x = 1` → `X = 1.`; `    print(x)` → `Print(x).`); fence blank
  lines and leading fence indentation are collapsed/trimmed; `    return 42` loses indentation.
- **Substitution idempotence** (`substitutions.json:325,337`, `converter.mjs:131-145`): chained
  `stuff→things→items` means second `convert()` changes output again; `The stuff is here.` becomes
  `The things is here.` (grammar).

## 6. Low findings and hygiene

- **N17 mask-secret**: `tools/mask-secret.mjs:162` preserves any line starting with `---`, `...`,
  `%` verbatim (inline secret after marker leaks); empty-value/alias branches at `:176-177,191-192`
  keep trailing comments, contradicting documented behavior. Tests 27/27 pass but miss these.
- **N18 docs/scripts/tooling**:
  - `hyperpipe-dsh-docs/preflight.mjs:23-26` sets `REPO=HERE/deepseek-harness` (missing) and
    requires nonexistent `superagent` profile/package (`:71-89,118`); `start-dsh.sh:8-9,35` hard-codes
    missing `/home/celos/hyperpipe-dsh/deepseek-harness`; log is created before `chmod 600` (short
    token-leak window, use `umask 077`).
  - `profiles/codemode/package.json:3` links missing absolute path; README bundle names/path stale.
  - `profiles/codemode/cordis.patch.yml`: claims "exactly TWO tools"/read-only, but
    `tool-fs-hashline` stays enabled exposing `pc_edit_hashline`/`pc_revert_hashline` plus
    read/search; default is `danger-full-access` / `approval: never`. Docs omit write tools.
  - `packages/web/web-search-brave/src/provider.ts:242-248` + README tell users to set Base URL in
    UI, but the Brave card exposes only API key; risk documented via legacy field only.
  - `brave-search-card-controller.ts:253-259` discards `credentials.set` refusal when a prior key
    exists (reports success though new key not saved).
  - `scripts/gen-tsconfig-paths.ts --check` still fails for `@deepseek-ai/dsh-hyperpipe-codemode`
    and `-sandbox` aliases.
  - `L1`: `ste/FINAL-REPORT-2026-12-10.md` old helper-0.8b/:8090 narrative; `crash-course-v3*.md`
    say "You are the helper"; `accounting-report.mjs:26` old acceptance era.
  - `L2`: `hyperpipe-gates.yml:14,104` stale `packages/hyperpipe/superagent` comment (and
    `FIXES-2026-12-11.md:62` falsely says zero references).
  - `L3`: `/home/celos/super-anything/opencode-shim/shim.log` mode 0664 in 0775 dir (UMask 0077
    doesn't fix existing file); third orphan `~/.config/opencode/service.json` (0600) remains.
  - `L6`: nested dirs have no own `.git`; monorepo tracks all. `.tmp-openui-probe/` untracked
    duplicate telemetry bundle not ignored.
  - `shim.mjs`: duplicate `id` key in `/v1/capabilities` (harmless), unbounded model/tool logging,
    unbounded upstream response buffering, quadratic brace parser on pathological model output;
    error bodies leak up to 200 chars of upstream text.
  - `ste/helper-client.mjs`: non-string job input throws TypeError; unknown job returns NONE.
  - `MIGRATION-DSH-DEDUP.md` / receipts / failure taxonomy / PRODUCTION-GAP docs contradict actual
    merge and files; `MIGRATION` still DRAFT and references absent `dsh-dedup-parity.md`.

## 7. Verified strengths / tests

- Test suites: `ste-converter/test.mjs` 70/70, `plugins/ste-compressor/test.mjs` 59/59,
  `tools/mask-secret.test.mjs` 27/27, `opencode-shim` unit tests 24/24 (Node v22.23.5),
  `openui tests/laneAuth.test.mjs` 15/15, `verify_vendored.py` OK (11 modules; worker hash matches).
- Secret file modes remain 0600; no credential values found in shim logs; `.credentials.yaml` not
  in current tree; no private keys or live tokens found in tracked non-upstream source scan.
- `super-anything` P1/P4 confinement still verified (bwrap mode, no `process`/`require`, scrubbed
  env); API auth coverage mostly sound (constant-time, fail-closed); Electron hardening and
  loopback/Host checks present; file-server path containment uses realpath.
- R1 bundle strip plugin logic matches pinned lang-core 1.2.0 export map; clean Desktop build
  proves pipeline works when toolchain is present.
- OpenUI path traversal/SSRF/command injection checks: no user-controlled SSRF or shell interpolation
  found; share ID traversal guarded; HTML sanitization mostly present.
- No `:5173` listener; `:8091` not listening; `:3080` not listening; current GUI is `:7788`.
- After restoring `anything-ui`, listeners were verified: loopback `:3456`, `:3457`, tailnet
  `100.87.170.35:3456`, and `:3460` shim.

## 8. Priority recommendations

1. **Owner (R2):** rotate every key ever present in `.credentials.yaml`, purge remote history, add
   rotation receipts.
2. **R1:** replace the repo OpenUI bundle/CSS with the clean Desktop copies or rebuild with working
   pnpm/node_modules and add a telemetry-free assertion to the build script.
3. **N1/N2/N16:** fix `capWords` recursion; remove/move plugin `wordsToNumerals` pre-pass; fix
   multi-line Cause, indented-code/fence preservation, substitution cycle.
4. **N4/N9/N10/N11:** restore deleted sidecar test suite + provenance checks; restore/justify gate
   exemption; wire STE preset into manifest; fix ui-artifacts dependency/IDs/tests/storage defaults.
5. **N3/N5/N12/N14/N15:** do not deploy OpenUI dev server; seat lane token and fail-closed; add
   scope deny-by-default/allowlist for Parrot and binary bridges; restrict `/tmp` document root;
   guard `decodeURIComponent` and supervise app-gate.
6. **R3/R4/N7/N8:** pick one canonical service stack, remove tailnet host hard-code, seat the shim
   key on the unit that actually serves `:3460`, fix launcher and DeepAI refresh/watchdog.
7. **N6/N13/N17/N18:** fix audit-check polarity, secret-scan paths, relay/env exposure, updater
   signer pinning; clean stale docs/scripts and untracked `.tmp-openui-probe/`.

## 9. Reproduction commands

```bash
cd /home/celos/hyperpipe-monorepo
node audit-check.mjs
node --input-type=module -e "import {convert} from './ste-converter/converter.mjs'; convert('It failed because ' + 'alpha '.repeat(25).trim() + '.')"
cd ste-converter && node test.mjs
cd ../plugins/ste-compressor && node test.mjs
cd ../tools && node --test mask-secret.test.mjs
cd ../opencode-shim && /home/celos/.nvm/versions/node/v22.23.5/bin/node --test *.test.mjs
cd ../hyperpipe-dsh-harness && git show --stat 350581526 | grep test_full_harness
bash ../openui-standalone/examples/app-frameworks/svelte/build-openui-bundle.sh  # fails: pnpm missing
ss -ltnp | grep -E ':(3080|3456|3460|4096|5173|7788)\b'
```

*All non-current claims were reproduced by the lead or a read-only verifier this session; secret
values were never printed.*
