# Migration Plan — Deduplicate the Live DSH Deployments

Status: DRAFT for owner approval. Author: lead agent. Date: 2026-12-11.
Scope: unify the two divergent live DeepSeek Harness trees so the GUI and super-anything consume ONE canonical DSH source (the monorepo `hyperpipe-dsh-harness/`). No credential changes. Staged, reversible, owner-supervised.

## 1. Current state (evidence)

Two live DSH deployments serve different apps:
- **GUI** `hyperpipe-dsh-web.service` runs the Desktop checkout `hyperpipe-dsh-app/hyperpipe-dsh-harness`, branch `openui-dsh-plugin` @ `6a096ee5` (audit M4). SDK client `0.2.3-alpha.3`. NOT managed by harness-updater (AUDIT-PASS3 P5).
- **super-anything** `anything-ui.service` loads its SDK at runtime via `STUDIO_DSH_SDK_PATH` -> `super-anything/hyperpipe-dsh/deepseek-harness/packages/sdk/client/lib/index.js`, branch `alpha4-codemode` @ `05f63003`. SDK client `0.2.3-alpha.4`. Managed by harness-updater (`sdkTree`). Remote `alpha4` = `/mnt/parrot/...` (mounted).

### Delta (measured, not assumed)
- Package sets are IDENTICAL (both include `ptc-runtime`/codemode, `sdk`, `session`, `web`, ...).
- Both contain `dsh-session-store`/`foldSurface` and `sourceTruncated` (M4 fix present in both).
- SDK client `src/`: only `client.ts` differs (9 lines). M4 defines `errorMessage` inline; alpha4 imports it from shared `@deepseek-ai/dsh-error`. `index.ts` public exports are IDENTICAL (`DeepSeekHarness`, `HarnessSession`, `validatedSessionEvent`, `RunOptions`, `NotificationSubscription`, `JsonRpcResponseError`).
- super UI imports only the public `@deepseek-ai/dsh-sdk-client/lib/index.js`; no internal session-API usage. => SDK contract is compatible across trees.
- M4-unique: `openui-dsh-plugin` fork work + `presets/ste.patch.yml` (H1) + audit fixes.
- alpha4-unique: alpha.4 base rebase adaptations (`Session.fromData`/`ArraySessionData`, `foldSurface` moved to `dsh-session-store`, `tool-fs-hashline` build wiring, `tsconfig.base` path aliases, regenerated pnpm-lock) + shared `dsh-error` refactor + version bump to alpha.4. No `ste` preset / openui bundle markers.

Conclusion: the trees are CLOSE (additive feature divergence + small build/version delta), not a deep API fork. Reconciliation is tractable.

## 2. Canonical target (recommendation)

Unify on the **alpha.4 base** in the monorepo `hyperpipe-dsh-harness/`, forward-porting M4's additive work. Rationale: alpha.4 is the newer upstream base with the shared `dsh-error` refactor and completed build adaptations; M4's unique work (openui plugin, `ste` preset, audit fixes) is additive and portable.

Result: ONE canonical branch (proposed `canonical/alpha4-openui`) containing alpha.4 base + codemode + openui plugin + ste preset + audit fixes. Both GUI and super consume it.

## 3. Staged phases (each: action -> verify -> rollback)

### Phase 0 — Discovery & parity baseline (read-only)
- Fetch `alpha4-codemode` into a scratch clone of the M4 checkout; compute `git merge-base` and full `src`-only diff (exclude node_modules/lib). Inventory every M4-unique vs alpha4-unique file.
- Snapshot SDK public exports + `dsh-sdk-protocol` surface; map super's backend (`.dsh-standalone`, superagent bridge, codemode gateway) and its protocol version.
- Deliverable: `receipts/dsh-dedup-phase0.md` (merge-base, diff stat, feature inventory, backend map). GATE: owner reviews delta before any merge.
- Rollback: none (read-only).

### Phase 1 — Reconcile canonical branch (in monorepo, offline)
- Phase 0 found NO merge-base (unrelated histories; the 2985-file raw diff is mostly upstream alpha.3->alpha.4 evolution). Do NOT git-merge. Evidence: `receipts/dsh-dedup-phase0.md`.
- Base `canonical/alpha4-openui` on `alpha4-codemode` (newer alpha.4 base + codemode SDK-session profile super needs + shared fork work already present).
- FEATURE-PORT the M4-unique work onto it: Brave search (`ui-settings-brave-search` + `web-search-brave`), Artifacts (`ui-artifacts`), `ste.patch.yml`, session/`file-references`/`sourceTruncated`, `ui-forge`/`ui-primitives`/`ui-directory-picker-native`. Cherry-pick `c1faf73e`/`f8449542`/`715d7abc`/`9b2f08ca`/`6a096ee5` and adapt to alpha.4 API (Session construction, dropped export subpaths, tsconfig paths).
- Keep `profiles/codemode` intact (super dependency); use shared `dsh-error` `errorMessage`; versions alpha.4.
- Build clean (pnpm install, tsc -b, tsdown host face); run harness test suites.
- Verify: build green, tests pass, SDK exports unchanged, ste preset + openui plugin present.
- Rollback: delete the canonical branch; monorepo main untouched until Phase 2 gate.

### Phase 2 — SDK parity gate (offline)
- Build canonical SDK client; diff public exports vs BOTH current trees (must be identical superset).
- Run super's SDK-dependent tests against the canonical client; verify protocol compatibility with super's backend.
- Deliverable: `receipts/dsh-dedup-parity.md`. GATE: owner approves parity before touching live services.
- Rollback: none (offline).

### Phase 3 — Migrate super-anything (reversible, live)
- Backup `ui/.env.local` + `harness-updater/config.json` (timestamped).
- Re-point `STUDIO_DSH_SDK_PATH` + updater `sdkTree` to the canonical tree; rebuild SDK client there.
- Use `harness-updater apply` (swaps sdkTree, restarts `anything-ui`, gates on rc+is-active with rollback). Keep alpha4 tree intact as rollback.
- Verify: UI 200, codemode execute/confine works, helper lane, app-gate pairing, N13 bind, N3 Host check.
- Rollback: restore `.env.local`+`config.json` to alpha4, restart `anything-ui` (updater rollback or manual).

### Phase 4 — Align GUI (owner decision P5, live)
- Bring `hyperpipe-dsh-web` under the canonical tree: either re-point the unit at the canonical checkout, or build canonical into the Desktop checkout. Owner chooses.
- Restart GUI; verify 401 auth-gate up, presets (incl. ste), tool-web M4 fix, openui plugin.
- Rollback: revert unit path / rebuild M4, restart.

### Phase 5 — Backend / standalone / superagent alignment
- Rebuild `.dsh-standalone` + superagent bridge from canonical; verify protocol match with the canonical SDK client.
- Give superagent a real unit (owner) or keep detached; verify.
- Rollback: restore prior standalone build.

### Phase 6 — Retire duplicates (after stable observation)
- Observation window (owner-set, e.g. 48h) with both apps on canonical.
- Retire alpha4 copy + `.bak-alpha3` (move to timestamped archive, not rm); reconcile/retire the `/mnt/parrot` alpha4 sync.
- Monorepo `hyperpipe-dsh-harness/` = single source; push canonical; archive any remaining redundant remotes.
- Rollback: restore from archive until observation closes.

## 4. Risks & mitigations
- alpha.3<->alpha.4 breaking changes (Session construction, dropped export subpaths, tool-fs-hashline wiring): mitigated by Phase 0 inventory + Phase 1 build/test gate; alpha4 adaptations already exist.
- SDK/backend protocol mismatch: Phase 2 parity gate + Phase 5 backend rebuild.
- GUI unmanaged (P5): explicit owner decision in Phase 4; updater refuses missing units.
- parrot sync dependency: verify before retiring alpha4 (Phase 6); keep archive.
- Live disruption: every live phase is reversible with a kept rollback tree + updater rollback gate; no big-bang.

## 5. Owner gates & constraints
- GATE after Phase 0 (delta review) and Phase 2 (parity) before any live change.
- Phase 4 GUI alignment + superagent unit + observation window = owner decisions.
- NO credential rotation/seating (set aside). NO change to Phase 0 sign-off gate (no strip before sign-off).
- All work in monorepo (source of truth); legacy dirs are legacy checkouts.

## 6. Sequence & effort (rough)
- Phase 0: ~0.5 day (read-only). Phase 1: ~1-2 days (merge+build+test). Phase 2: ~0.5 day. Phase 3: ~0.5 day (live, reversible). Phase 4: ~0.5 day (owner). Phase 5: ~0.5 day. Phase 6: after observation.
- Critical path: Phase 1 reconciliation (build wiring conflicts) is the main effort; SDK delta itself is trivial (9 lines).

## 7. Immediate next step
- On approval, execute Phase 0 (read-only discovery) and deliver the delta receipt for review. No live changes until gates pass.