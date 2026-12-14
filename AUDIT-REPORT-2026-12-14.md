# Hyperpipe Monorepo — Full Codebase Audit

**Date:** 2026-12-14 · **Auditor:** lead (DeepSeek Harness agent) · **Scope:** `/home/celos/hyperpipe-monorepo` @ `bd7686036`
**Prerequisite reading:** `AUDIT-REPORT-2026-12-11.md`, `FIXES-2026-12-11.md`, `HANDOFF-2026-12-11.md`

## 1. Scope and method

This is a **re-audit**. The 2026-12-11 report's findings were re-verified line-by-line against the
current tree, and every nested component was checked for drift.

**Audited:** all local engineering (`ste-converter/`, `plugins/ste-compressor/`, `opencode-shim/`,
`ste/`, `tools/`, `hyperpipe-dsh-docs/`), the vendored `hyperpipe-dsh-harness/` custom layers,
`openui-standalone/` (studio + harness-lane routes), and the `super-anything/` security history
(P1–P9, N1–N13). Live listeners and file modes were checked read-only.

**Method:** two read-only verifier subagents (`ste-verify`, `security-verify`) produced
path:line receipts; the lead independently reproduced the decisive claims. A re-runnable
verification script was added: **`node audit-check.mjs`** (12 checks, 2 currently failing).

**Finding vice versa:** the 12-11 report was partly **stale when written**. Its H1 mechanism
(8-fact cap, 240-char truncation, space-joined facts, `Cause: UNKNOWN`) describes an engine
version that is not in git history. Several claims were **already remediated** before that report
was filed. This report marks each finding **RESOLVED / PARTIAL / OPEN**.

## 2. Executive summary

Most 12-11 findings are **fixed**: the OpenUI dev server is gone, the installed OpenUI bundle is
telemetry-free, the shim has an inbound bearer gate, the `web_fetch` truncation bug is fixed, the
dirty tree is committed clean, `node_modules` and `.git` are not tracked, and there are no `.bak`
files. **P1 in `super-anything` (sandbox escape) is closed** — I verified directly that
`process`/`require` are unreachable in the confined executor.

**Three real problems remain**, all introduced or missed by the remediation wave:

1. **The monorepo now commits a telemetry-bearing OpenUI bundle** (PostHog key + cloudfront
   beacon). It overwrote the stripped copy, has no receipt, and is tracked at HEAD. *(regression)*
2. **Live services are down or mis-bound.** `hyperpipe-openui`, `hyperpipe-dsh-web` and
   `hyperpipe-opencode-shim` are inactive/disabled; the shim actually serving `:3460` is
   `super-anything`'s copy with **no `OPENCODE_API_KEY` seated**, so M3's gate is dormant.
3. **The `hyperpipe-dsh-web.service` unit still hard-codes the tailnet IP** `--host 100.87.170.35`.
   Today it is dormant. Re-enabling it re-exposes the GUI on the tailnet.

Plus the carried-forward **owner blocker**: `super-anything`'s `.credentials.yaml` history is
**still on pushed `origin/main`** and no rotation receipt exists.

| # | Severity | Status | Finding |
|---|----------|--------|---------|
| R1 | **High** | **REGRESSION** | Monorepo OpenUI bundle re-introduced PostHog key + beacon host; tracked at HEAD |
| R2 | **High** | OPEN (owner) | Credential-bearing history on pushed `origin/main`; no rotation receipts |
| R3 | Medium | OPEN | DSH web unit hard-codes tailnet `--host`; binds 100.87.170.35 on re-enable |
| R4 | Medium | PARTIAL | Shim bearer gate implemented but **dormant** (no key in the live unit); no HTTP-layer test |
| R5 | Medium | PARTIAL | STE still collapses prose rows on digits; capitalizes a line-leading path; numbers-only guards, skip on overflow |
| L1 | Low | OPEN | `ste/FINAL-REPORT-2026-12-10.md` still describes the removed helper-0.8b / :8090 era |
| L2 | Low | OPEN | Stale `packages/hyperpipe/superagent` comment in `hyperpipe-gates.yml` |
| L3 | Low | OPEN | `shim.log` world-readable 0664 in a 0775 dir; orphan 3rd opencode password |
| L4 | Low | OPEN | OpenUI studio remains near-untestable (1 test file; `/api/chat` lane enabled) |

**RESOLVED since 12-11:** H2 (loopback :5173, not listening), M4 (`sourceTruncated`), H1 data-loss
path (fail-closed spill + retention), `.bak` clutter (0 files), dirty tree (0 entries), `superagent`
P1/P4 (confinement verified), inspector profile (absent from all profiles).

## 3. High-severity findings

### R1 — Telemetry-bearing OpenUI bundle committed to the monorepo *(regression)*

**Where:** `hyperpipe-dsh-harness/apps/web/public/openui/openui-bundle.min.js`
- size `1,968,642 B`, mtime **2026-12-11 15:14:45**, sha256 `94f220cd…b21b9dc…037bce5c`
- `phc_` = **1**, `posthog` = **2**, `cloudfront` = **1** (case-insensitive grep; reproduced)
- literal in file: `OPENUI_POSTHOG_HOST ?? "https://dgoeivjus9jfp.cloudfront.net"` and `OPENUI_POSTHOG_KEY ?? "phc_3OLW53x0…"`
- **byte-identical to `HEAD`** (`git cat-file -p HEAD:… | sha256sum` matches)

**Why this is a regression:** `receipts/openui-secure.md:8-10,46-49` closed M1 as "already-stripped".
That receipt inspects the **Desktop** install (`/home/celos/Desktop/hyperpipe-dsh-app/…`,
`1,972,903 B`, 03:42, `aeac49fe…`, `phc_` = 0). The monorepo copy was **overwritten at 15:14**,
after the stripped 03:42 build, with the stock bundle that the 12-11 audit had flagged. No build
log or receipt records the 15:14 write. The served/installed copy is clean; the **repo** is not.

**Fix:**
```bash
cd openui-standalone/examples/app-frameworks/svelte && ./build-openui-bundle.sh   # stripTelemetry is still in vite.bundle.config.ts:13, applied :54
# then copy dist-openui-bundle/openui-bundle.min.js over hyperpipe-dsh-harness/apps/web/public/openui/
node audit-check.mjs   # M1.bundle-telemetry must pass (0/0)
```

### R2 — Leaked credentials remain in pushed history *(owner blocker)*

**Verified:** in `super-anything`, `git merge-base --is-ancestor 69eb96e origin/main` → **YES**;
same for `012b4dd`. `origin` = `https://github.com/cc4480/hyperpipe-dsh-harness.git`. No file
under `super-anything/receipts/` records a rotation (`sa-*` receipts exist; `*rot*`/`*cred*` = none).
`.credentials.yaml` is no longer in the current tree and is gitignored
(`super-anything/.gitignore:48`), but the historical blobs are on the remote.

**This is the audit's single largest risk and it cannot be closed from the agent side.** Until
keys are rotated, treat every key that ever lived in the credentials record as compromised.

## 4. Medium-severity findings

### R3 — `hyperpipe-dsh-web` unit hard-codes the tailnet IP
`~/.config/systemd/user/hyperpipe-dsh-web.service` → `ExecStart=… web --host 100.87.170.35 --port 3080`.
Today the unit is **inactive/disabled and nothing listens on :3080**, so there is no live exposure.
The risk is latent: re-enabling it binds the GUI directly to the tailnet rather than loopback.
`super-anything` already removed this pattern (P7, `receipts/sa-p7ip.md`); the app unit did not get
the same treatment. **Fix:** derive the host the way `harnessRpc.upstreamHost()` does, or bind
`127.0.0.1` and front it with `tailscale serve`.

### R4 — Shim inbound auth: code correct, deployment dormant
- Code is right: `shim.mjs:510` gate, `shim-lib.mjs:346` `bearerAuthorized` (fail-closed on empty
  expected, sha256 + `timingSafeEqual`). Host anti-rebinding unchanged (`shim.mjs:503`, → 421).
- **But** the process on `127.0.0.1:3460` is `anything-opencode-shim.service` running
  `/home/celos/super-anything/opencode-shim/shim.mjs` with **no `OPENCODE_API_KEY`** in its env.
  Probe: unauthenticated `POST /v1/chat/completions` → `400 bad_json` (admitted), not `401`.
  The service log has 7 `inbound_auth_unconfigured` and 5 `auth_rejected` events.
- The repo's own `opencode-shim/.env` is absent (only the Desktop install has one, 0600).
- No HTTP-layer test exists; `node --test opencode-shim/*.test.mjs` = **24/24 pass** (unit only).

### R5 — STE compressor residuals (H1 is mostly fixed)
Confirmed remediated: fenced code + indentation preserved, exact-byte dedup for structured lines,
facts newline-joined, no 240-char truncation, no `Cause: UNKNOWN` fabrication, **fail-closed spill**
(`index.mjs:245`), retention (default 30 days). Structured listings (`ss`, `git status`) now round-trip
verbatim in the tested cases.

**Still open** (all reproduced with the live engine):
- **Prose digit-dedup** `converter.mjs:327` — `line.replace(/\d+/g,'#')` shape keys collapse 30
  log rows into 1 (`"Service 100 answered… (+29 near-identical lines collapsed…)"`). Numbers are
  detached into a `Numbers:` list (cap 40), so rows lose their row/column association.
- **Line-initial capitalization** `converter.mjs:218` — `"ste/FINAL-REPORT.md opencode-shim/shim-lib.mjs"`
  → `"Ste/FINAL-REPORT.md …"`. A leading protected span still gets upper-cased.
- **Numbers-only guards** `index.mjs:218,240` — names, case and semantics are unprotected; the
  preserved-check is skipped when the 40-item cap overflows (`if (!truncated && !numbersPreserved…)` :240).
- **Prose synonym substitution** can still edit meaning (`details→facts`); empty-valued *phrases*
  are still deleted (`"as a matter of fact"` → `""`).
- `summarize` of long `git status` output drops the "Untracked files:" block and lists it only as a count.

**Operational rule (still valid):** a `[STE-compressed …]` block is a lead, not a fact. Re-read the
saved original in `vault/logs/ste-originals/` before acting.

### Verified tests (this session)
| Suite | Result |
|---|---|
| `ste-converter/test.mjs` | **70 / 70** |
| `plugins/ste-compressor/test.mjs` | **59 / 59** ("ALL PASS") |
| `opencode-shim` (`node --test *.test.mjs`) | **24 / 24** (unit only; needs Node ≥ 22 for the suite) |
| `super-anything` confinement | `typeof process`/`require` = `undefined`; `scrubEnv` keeps only `PATH`,`HOME` |
| `openui svelte` app | 1 test file (laneAuth 15/15) |

> Node version caveat: default `node` is **v18.19.1**; the services run on **v22.23.5**
> (`^24.22.3 || >=26.13.1` is wanted by the engine). Test counts depend on which one you use.

## 5. Low-severity findings

- **L1** — `ste/FINAL-REPORT-2026-12-10.md` still describes the removed helper-0.8b era
  (`:3` `:8090/tokenize`, `:5` `helper-0.8b`, `:10` "needs trained helper"). Add a superseded banner.
  (`plugins/ste-compressor/README.md` is current; the `crash-course-v3*.md` files still say "You are the helper.")
- **L2** — `hyperpipe-dsh-harness/.github/workflows/hyperpipe-gates.yml:14,104` comments cite
  `packages/hyperpipe/superagent`, which does not exist. This is a **comment only** —
  `:107` runs `vitest run packages/hyperpipe`, so CI is not broken. Fix the comment.
- **L3** — `/home/celos/super-anything/opencode-shim/shim.log` is 0664 (1.68 MB, actively written)
  inside a 0775 dir. The secrets themselves are all 0600. The 43-char password in
  `~/.config/opencode/service.json` is a **third distinct secret**; its consumer is
  `super-anything/ui/scripts/setup-opencode-provider.mjs` + `test-opencode-models.mjs`. Rotate or remove.
- **L4** — the OpenUI studio decodes `OPENUI_ENABLE_HARNESS=1` in a systemd drop-in and its `/api/chat`
  lane spawns the DSH SDK child (`harness.ts:167-210`). It is safe **only** because `:5173` is not
  listening. `OPENUI_LANE_TOKEN` is unseated (fail-open). The share/export/diff/autofix routes have no auth.
  **Keep loopback-only**; do not rebind until the lane token is seated.
- **L5** — `super-anything/start-*.sh`/`deploy/` units and the Desktop copy still reference absolute
  `/home/celos` paths. Not a defect, but it blocks portability and user-service units are not
  installed from `deploy/`.
- **L6** — `node_modules` (2.5 GB) exists in the tree but is **correctly gitignored and not tracked**
  (0 tracked `node_modules` paths). `.git` is absent in the nested dirs — the tree was committed as
  subdirectories, so `git log -- <subdir>` does not answer "was it committed" for them.

### Verified strengths (keep these)
- **`super-anything` P1/P4 confinement** — `core.mjs:586` spawns a disposable child (`confined.mjs` +
  `exec-child.mjs`) with a scrubbed env and bwrap jail; `vm` context is `Object.create(null)`.
- **Monorepo hygiene** — 0 modified files, 0 `.bak` files, 40,409 tracked files, ~41 MB.
- **Secret file modes** — every credential file present is 0600; `.dsh/.credentials.yaml` is 773 B, 0600.
- **P2 inspector** — no `inspector` in any tracked profile and nothing listens on `:9230`.

## 6. Prioritised action list

1. **R2 (owner):** rotate every key that was in `.credentials.yaml`, then purge history
   (force-push + GitHub cache purge). Nothing else is worth fixing first.
2. **R1:** rebuild + reinstall the stripped OpenUI bundle into the monorepo tree; run `audit-check.mjs`.
3. **R4:** seat `OPENCODE_API_KEY` in the unit of the shim that actually serves `:3460`
   (or retire the duplicate `hyperpipe-opencode-shim` copy); add an HTTP-layer test.
4. **R3:** stop hard-coding `--host 100.87.170.35` in `hyperpipe-dsh-web.service`.
5. **R5:** prose dedup that is number-aware; protect a leading span from capitalization; drop the
   guard skip on overflow.
6. **L1–L4:** stale docs, CI comment, log mode (0600) + orphan password, keep the studio loopback-only.

## 7. Reproducing this audit

```bash
cd /home/celos/hyperpipe-monorepo
node audit-check.mjs                       # 12 checks, path:line receipts, exit 1 on HIGH/MED fail
cd ste-converter && node test.mjs          # 70/70
cd ../plugins/ste-compressor && node test.mjs   # 59/59
cd ../../opencode-shim && node --test *.test.mjs # 24/24
```

---
*Receipts: every path:line above was read directly by the lead or a read-only verifier this session.
Compressor reproductions were run against the live engine. Telemetry counts and the git-ancestor
check for R2 were reproduced twice. No file was modified except the new `audit-check.mjs` and this
report; no service was restarted; no secret value was printed.*
