# Hyperpipe DSH App — Codebase Audit Report

**Date:** 2026-12-11 · **Auditor:** lead (DeepSeek Harness agent) · **Scope:** `/home/celos/Desktop/hyperpipe-dsh-app`

## 1. Scope and method

Audited: the harness fork (`hyperpipe-dsh-harness`, 26 commits: upstream `dsh 0.2.3-alpha.3` import + 25 local commits, plus 21 uncommitted files), `opencode-shim/`, `openui-standalone/`, `plugins/ste-compressor/`, `ste-converter/`, `ste/`, `vault/`, the web profile (`~/.dsh/profiles/web/cordis.patch.yml`), systemd user services, credential storage, and network exposure. The full upstream DSH monorepo and `node_modules` were out of scope except where custom code touches them.

Method: four read-only fact workers (harness, shim, openui, STE/vault) gathered facts in ASD-STE100 report format with path:line receipts; the lead assessed severity and spot-verified every decisive claim against source. All four worker reports were accepted in template; no NON-STE returns were needed.

**Audit-integrity note:** the live STE compressor corrupted several large tool outputs during this audit (dropped most listing lines, split IP addresses, renamed identifier segments). Working from those lossy summaries, the lead's initial inventory reconstruction introduced file and listener names that do not exist; two workers were briefly dispatched against false paths. Every affected fact was re-verified from the preserved originals in `vault/logs/ste-originals/`. This is finding H1 below, observed live end-to-end.

## 2. Executive summary

The custom engineering is generally strong: the hyperpipe sandbox/codemode confinement, vendored-sidecar provenance pinning, Brave key handling, and shim injection guards are well designed and tested. The two serious problems are (1) the **STE compressor silently alters and drops facts in structured tool output**, and downstream readers (including this audit's lead) reconstruct false details from the lossy residue, and (2) an **unauthenticated, tailnet-exposed OpenUI dev server** that can spawn DSH agents and spend paid API keys. A stale OpenUI bundle installed in the DSH web app still ships third-party telemetry. Repo hygiene (dirty tree, gutted lockfile, broken CI reference) is the main maintainability risk.

| # | Severity | Finding |
|---|----------|---------|
| H1 | **High** | STE compressor alters/drops facts in tool output; lossy summaries drive false reconstructions; silent spill failure can lose originals; no rotation |
| H2 | **High** | OpenUI dev server on tailnet IP :5173, no auth, agent-spawning harness lane + paid API lanes |
| M1 | Medium | Installed OpenUI bundle in DSH web public contains PostHog telemetry key + beacon host |
| M2 | Medium | Repo/release hygiene: 21 dirty files, 17+ `.bak` files, lockfile −720 lines, CI references missing package |
| M3 | Medium | Shim verifies no inbound Authorization; any local process can use the opencode lane; HTTP layer untested |
| M4 | Medium | `web_fetch` article extraction resets `sourceTruncated` to false (truncation signal lost) |
| L1 | Low | Desktop launcher broken: `start-app.sh` does not exist |
| L2 | Low | Stale docs: ste-compressor README and FINAL-REPORT describe the removed 0.8B helper era |
| L3 | Low | Vault notes group/world-readable (0775/0664); originals can embed sensitive tool output; no retention |
| L4 | Low | Line-based secret masking fails on multi-line YAML values (observed live during audit) |
| L5 | Low | Second opencode password in `~/.config/opencode/service.json`; consumer unidentified |
| L6 | Info | `ui-artifacts` root dir absent (created on demand); `ui-artifacts` package has no tests |

## 3. High-severity findings

### H1 — STE compressor alters structured tool output; lossy summaries drive false facts

**Where:** `plugins/ste-compressor/index.mjs` (loaded by absolute path from `hyperpipe-dsh-harness/packages/bundle/web-app/cordis.patch.yml:691-696`, `thresholdChars: 4000`), engine `ste-converter/converter.mjs`.

**Mechanism (verified in source and by worker reproductions):**
- `summarize()` keeps at most **8 fact lines** (`converter.mjs:178,209`), truncates each to **240 chars** (`:213`), and joins all facts with spaces into one line (`:228`) — line boundaries and row/column relationships are destroyed.
- Dedup masks **all digits** (`line.replace(/\d+/g,'#')`, `converter.mjs:201`): rows that differ only in numbers (ports, PIDs, sizes, file names with digits) collapse to one survivor. Structured listings (`ls`, `ss`, `git status`) are exactly this shape.
- **Sentence splitting on every `. ! ?`** (`converter.mjs:108`) breaks dotted tokens that the protection regex (`:41-52`) does not cover whole. Protection misses lowercase hyphenated names, dotted identifiers, file names, and IPs. Proven reproductions: `listener 127.0.0.1:4096` → `Listener 127.0. | 0.1:4096.`; `if (!r) throw new Error(e)` → `If (. | R) throw new Error(e).` (code logic destroyed); `opencode-shim.mjs` → `Opencode-shim. | Mjs.`.
- **First-char capitalization** (`converter.mjs:151`) changes case-sensitive paths (`ste/FINAL-REPORT.md` → `Ste/FINAL-REPORT.md`).
- **Substitution renames identifier segments**: the word regex splits on hyphen/underscore/dot, then each segment is mapped (`execute→run`, `delete→remove`, `verify→check`, `function→work`, `details→facts`, …). Proven: `execute-command delete-file verify-config` → `Run-command remove-file check-config.` — real names become names that do not exist. Empty-value mappings **delete** words (`automatically`, `successfully`, `correctly` → `''`, `converter.mjs:77`).
- The plugin appends out-of-context `Numbers:`/`Paths:` lists capped at 40 (`index.mjs:183-197`), mixing tokens from dropped lines into the summary. Merged multi-chunk output is rebuilt from only the first 6 body lines with `Cause: UNKNOWN` forced (`index.mjs:200-204`).
- Safety guards check **numbers only** (`inventedNumbers` `index.mjs:180`, `numbersPreserved` `:199`) — and the preserved-check is **skipped entirely when the 40-item cap overflowed** (`if (!truncated && !numbersPreserved(...))`, `:199`). Names, addresses, case, and semantics are unprotected. A summary that passes the guards but contains altered names/IPs is accepted and **replaces** the original (`:241`); fail-open does not catch it.

**What the engine cannot do (verified):** the rules path has no generative step; it cannot synthesize a token absent from its input. Grep over all 49 preserved originals confirms `dsh-external-agents` and `8765` appear in **zero** originals. Wholly absent tokens in a summary therefore come from the **reader reconstructing** the lossy residue (or from the removed model-era helper, whose hallucination is documented in `ste/FINAL-REPORT-2026-12-10.md:17-19`).

**Observed incidents this session (originals preserved in `vault/logs/ste-originals/`):**
1. `2026-12-11T09-21-53-061Z-bash.txt` (workspace `ls`): the summary kept only a handful of lines plus detached Numbers/Paths tokens. From that residue the lead reconstructed a plausible-but-false inventory (`opencode-shim/opencode-shim.mjs`, `.opencode/opencode.json`, `plugins/dsh-external-agents/`, 11 `patch-*.mjs` scripts) — **none exist** (verified by `find`, `git ls-files`, `git log --all`). Two workers were dispatched against false paths and corrected mid-flight. Root cause: lossy compression; the invention step happened at reconstruction.
2. `2026-12-11T09-23-13-876Z-bash.txt` (`ss` + systemd): the original contains `127.0.0.1:4096` (listener) **and** `0.0.0.0:*` (ss peer column). Digit-masked dedup collapsed the LISTEN rows, dot-splitting fragmented the IPs, and space-joining merged fragments across lines — enabling the false association `0.0.0.0:4096`, which the lead initially reported as an exposure. Every digit token exists in the original, so both numeric guards **pass**. The real state is loopback-only. The summary also dropped the real vite (:5173) and next-server (:3456) listeners — the genuinely exposed services.
3. Worker reproductions on live session output: `ctx.logger.warn` rendered as `Ctx. Logger. Warn.`; a thrown-error line rendered as `If (. R) throw new Error(...)`; paths rendered with altered case (`Ste/FINAL-REPORT...`).

**Data-loss path:** originals spill to `vault/logs/ste-originals/` but spill failure is a silent `catch { return null }` (`index.mjs:118`); compression then proceeds and dropped lines exist nowhere. **No retention/rotation** exists (no crontab; only writer is `index.mjs:33`).

**Impact:** agents receive altered names, broken IPs, destroyed code logic, and dropped rows as authoritative history, then confidently fill the gaps. Decisions, repairs, and reports built on them can be wrong in both directions — this audit itself was briefly led astray. The "fail-open" design protects against crashes, not against confident falsehoods that pass numeric guards.

**Recommendation:** (a) skip structured-output tools (`bash`, `grep`, `glob`, `git`-style output) or detect tabular/listing shapes and pass them through unchanged; (b) protect IPs, dotted identifiers, file names, and lowercase hyphenated names as whole spans before sentence splitting; (c) never apply synonym substitution inside identifier-like tokens; (d) make dedup number-aware and preserve line boundaries in `Facts:`; (e) fail **closed** when the spill fails; (f) never skip the preserved-check on cap overflow; (g) add rotation for `ste-originals/`. Until fixed, treat any `[STE-compressed …]` block as a lead, not a fact, and re-read the saved original before acting.

### H2 — Unauthenticated OpenUI dev server exposed on the tailnet

**Where:** `openui-standalone/start-openui.sh:27-35,98-100` (vite dev `--host <tailscale-IP> --port 5173`), systemd `hyperpipe-openui.service`; live listener `100.87.170.35:5173` (PID 1607).

**Facts:** the served SvelteKit app exposes API routes `api/{chat,share,export,diff,models,autofix}` with **no authentication**. The chat route holds lanes to paid/hosted APIs (`api.thesys.dev` with `THESYS_API_KEY`, an ember proxy with `EMBER_PROXY_TOKEN`, QWEN/OPENAI compat keys — `examples/app-frameworks/svelte/src/routes/api/chat/+server.ts:35-112`, `src/lib/server/lanes.ts:13-31`). The **harness lane spawns the DSH SDK child process** over stdio (`src/lib/server/harness.ts:13-15,184-189`, `OPENUI_DSH_SDK_PATH` set by the launcher) — i.e., anyone who can reach :5173 can drive DSH agents with the app's credentials and workspace. A share store writes/reads JSON files (`data/shares/`, 21 files). Vite dev servers also expose source and `/@fs/` paths.

**Context:** the DSH web app itself (:3080) is token-gated (`DSH_LAUNCH_TOKEN_FILE`, `DSH_REDACT_URL_TOKEN=1`) and opencode/shim bind loopback only — those are fine. Also on this host: a next-server listens on `192.168.1.100:3456` **and** `100.87.170.35:3456` (LAN + tailnet; outside this app, noted for completeness).

**Recommendation:** bind the OpenUI dev server to 127.0.0.1 (access via tailscale serve/SSH tunnel if remote access is needed), or put authentication in front of it; disable the harness lane unless explicitly needed; review the :3456 next-server exposure.

## 4. Medium-severity findings

### M1 — Telemetry still shipped in the installed OpenUI bundle
`hyperpipe-dsh-harness/apps/web/public/openui/openui-bundle.min.js` (1,968,642 B, Dec 10 02:30) contains **1 PostHog key (`phc_…`, 47 chars) and 1 `cloudfront.net` beacon host** (verified by grep). The current app build `openui-standalone/examples/app-frameworks/svelte/dist-openui-bundle/openui-bundle.min.js` (1,972,903 B) contains **0 of each** — the `stripTelemetry` plugin (`vite.bundle.config.ts:13-44`) was added after the installed copy was made. The DSH GUI therefore still beacons telemetry. **Fix:** re-run `build-openui-bundle.sh` to reinstall the stripped bundle; verify `grep -c phc_` = 0 afterwards.

### M2 — Repo and release hygiene
- 21 modified files (+230/−41) and 17+ untracked `.bak-*` backups live in the checkout; untracked new packages (`web-search-brave`, `ui-settings-brave-search`, `extract.ts`, `ste.patch.yml`, `.agents/skills/vault-memory/`) are not committed. A clean clone cannot reproduce the running app.
- Snapshot commit `42bdaba3` deleted **720 lines from `pnpm-lock.yaml`** (verified `git show --stat`). Lockfile integrity for reproducible installs is compromised; regenerate with `pnpm install --lockfile-only` and review the diff.
- CI workflow `.github/workflows/hyperpipe-gates.yml:14,104` references `packages/hyperpipe/superagent`, which **does not exist** in the checkout — the gate job cannot pass as written.
- Test gaps: `ui-artifacts` has no tests; the shim's HTTP/session/streaming layer has no direct tests (helpers only); the OpenUI Svelte app has no tests (monorepo has 229 test files, app has 0).
- The OpenUI app carries **both** `package-lock.json` and `pnpm-lock.yaml` — drift risk; keep one.

### M3 — Shim inbound auth and test coverage
`opencode-shim/shim.mjs` binds `127.0.0.1:3460` and checks only the **Host header** (loopback names, `:495-498`) and JSON content type; it never reads `Authorization` (verified: zero matches). The profile's `OPENCODE_API_KEY` is therefore not enforced by the shim. Any local process/user can consume the opencode lane and its quota. The Host check does block DNS-rebinding reads, and loopback-only binding limits exposure — hence Medium, not High. The pure helpers have 21+2 good tests (`shim-lib.test.mjs`, `sync-model-capabilities.test.mjs`); the HTTP layer (session lifecycle, streaming, error mapping) is untested. **Fix:** verify a bearer token inbound (the key already exists in the credentials domain) and add HTTP-layer tests.

### M4 — Truncation signal lost in web_fetch extraction
Uncommitted `packages/web/tool-web/src/fetch.ts` change: when `extractArticleHtml()` succeeds, the result returns `sourceTruncated: false` even if the upstream provider truncated the page (the code comment acknowledges this). Models may treat partially-fetched pages as complete. **Fix:** propagate the provider's truncation flag through the extraction path. (The extraction itself is well guarded: `extract.ts`, 38 lines, JSDOM + `@mozilla/readability` 0.6.0, 200-char minimum, falls back on error; 3 new tests added.)

## 5. Low-severity findings

- **L1 — Broken desktop launcher:** `Hyperpipe-DSH.desktop` has `Exec=/home/celos/Desktop/hyperpipe-dsh-app/start-app.sh`; the file does not exist. Create it (e.g., `systemctl --user start hyperpipe-dsh-web hyperpipe-openui` + open browser) or fix the Exec line.
- **L2 — Stale docs:** `plugins/ste-compressor/README.md` still describes the removed helper-0.8b HTTP service on :8090; `ste/FINAL-REPORT-2026-12-10.md` describes the model era. Current code is rules-only (helper removed 2026-12-11 after double-compress degeneration; `ste/helper-client.mjs:1-2`). Update both.
- **L3 — Vault permissions/retention:** `vault/` root is 0775 and note dirs/files 0775/0664 (group-readable); `logs/` and `ste-originals/` are correctly 0700/0600. Originals embed raw tool output and can contain sensitive text; no rotation exists. The vault-memory skill rule "never put credentials in the vault" is good; enforce it for spilled originals too (scan or restrict).
- **L4 — Masking fragility:** during this audit a line-based mask (`sed` per line) left the continuation line of a multi-line YAML API key unmasked in tool output. Use structured (YAML-aware) redaction for credential files; avoid dumping them at all.
- **L5 — Password hygiene:** `server-password` (shim) and `OPENCODE_PASSWORD` (env) are the same value (first 6 `f46ff6`, len 48, both 0600 — good); `~/.config/opencode/service.json` holds a **different** password (first 6 `rF6jQT`, len 43) whose consumer was not identified. Identify and rotate or remove.
- **L6 — Informational:** profile `ui-artifacts.root` points at `…/hyperpipe-dsh-app/artifacts`, which does not exist yet; `collect.ts:168` creates dirs on demand, so this is benign. Long-lived credentials by design: `cookieMaxAgeDays: 3650` (profile :254) plus the persistent launch token (`browser-auth.ts` change, file 0600, ≥32 chars, random fallback) — acceptable for a single-user tailnet app, but document a rotation procedure.

## 6. Verified strengths (keep these)

- **Sandbox/codemode confinement** (`packages/hyperpipe/`): bwrap `--unshare-net --ro-bind / --tmpfs /tmp --die-with-parent`; env allowlist with tombstones (incl. `PYTHONPATH`); worker AST bans imports/dunders, 21-name `SAFE_BUILTINS`; fail-closed catalog sync; approval pause for non-readOnly tools; 40k-char return caps; description sanitization with quarantine. Vendored sidecar pinned by version + per-file SHA-256 (`services/hyperpipe-mcp3/provenance.json`). 9+3+5 spec files plus a 952-line gates script.
- **Brave search key handling:** secret-role config, credential-ref resolution, 0600 file/0700 dir, never logged, `redirect: 'error'`, settings card never reads the literal back. Tests present.
- **Shim design:** loopback-only, Host-header anti-rebinding, argv-array spawns (no shell strings), no eval, stateless sessions deleted in `finally`, image path denies all upstream permissions, tool-call parsing restricted to caller-known names with code-fence/nested-JSON skips, correct 429/Retry-After mapping, graceful shutdown, zero third-party deps.
- **Service hardening:** `UMask=0077` on all units, `Restart=on-failure`, `SuccessExitStatus=143`, launch-token file 0600, `DSH_REDACT_URL_TOKEN=1`, serve.log password redacted, opencode bound to 127.0.0.1 only.
- **Secrets:** no live keys in tracked git files or custom scripts (scan hits were `ask-` false positives); keys live in `~/.dsh/.credentials.yaml` (0600) and 0600 env/password files.
- **Compressor design intent:** fail-open on exceptions, idempotent double-compress guard, shorter-only replacement, accounting log — the right skeleton; H1 is about what the rules engine does to structured text, not about crashes.

## 7. Prioritized action list

1. **H1:** restrict/fix the STE compressor (skip structured output; protect IPs/identifiers/filenames; number-aware dedup; keep line boundaries; fail-closed spill; no guard-skip on overflow; rotation). Interim rule: re-read saved originals before acting on any compressed block.
2. **H2:** bind OpenUI dev server to loopback or add auth; gate the harness lane.
3. **M1:** rebuild + reinstall the telemetry-stripped OpenUI bundle into `apps/web/public/openui/`.
4. **M2:** commit or stash the dirty tree; regenerate `pnpm-lock.yaml`; fix the `superagent` CI reference; remove `.bak` clutter (move to `backups/`); add shim HTTP + ui-artifacts tests.
5. **M3/M4:** enforce inbound bearer on the shim; propagate truncation flag in `fetch.ts`.
6. **L1–L5:** fix desktop launcher, refresh stale docs, tighten vault note permissions, use structured redaction, resolve the second opencode password.

---
*Receipts: all path:line references above were read directly by the lead or by read-only workers and spot-verified. Preserved compression originals: `vault/logs/ste-originals/2026-12-11T09-21-53-061Z-bash.txt`, `…T09-23-13-876Z-bash.txt`, `…T09-24-44-108Z-bash.txt`. Worker reports: harness-facts, shim-facts, openui-facts, ste-facts (all STE-template, accepted), plus the ste-facts follow-up with node reproductions of the alteration paths and the zero-original grep proving the rules engine cannot invent absent tokens.*
