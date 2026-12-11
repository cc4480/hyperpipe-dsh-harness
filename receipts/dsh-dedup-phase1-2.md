# Phase 1+2 Receipt — DSH Dedup: canonical adopted + parity (owner-directed)

Date: 2026-12-11. Tree: tree-07994b740f591f17. Owner directive: adopt alpha4 (current clean worker-less implementation); M4 feature commits are worker-era -> remove; keep shared foundation; no trash in codemode; proceed.

## Phase 1 — canonical reconciled
- Canonical = alpha4-codemode @ 05f63003 (newer alpha.4 upstream base + clean SDK-session codemode profile + shared foundation).
- Integrated into monorepo hyperpipe-dsh-harness/ via merge commit 350581526 (2 parents: prior monorepo main + canonical/alpha4-openui). BOTH histories preserved. Pushed e1fcbb332..350581526, in-sync 0/0.
- KEPT (shared foundation, present in alpha4): OpenUI/Svelte renderer, tool-fs-hashline, hyperpipe-context/tool-binaries, MCP3 sidecar, codemode/sandbox hosts, sdk client/app/protocol, component-library schema.
- KEPT (alpha4-unique): profiles/codemode SDK-session profile; alpha.4 rebase adaptations (tsconfig paths, Session.fromData/ArraySessionData, foldSurface->dsh-session-store, hashline wiring, pnpm-lock, versions alpha.4).
- REMOVED (M4 worker-era, per owner): client/ui-artifacts, web/web-search-brave, client/ui-settings-brave-search, bundle/web-app/presets/ste.patch.yml, experimental/client-ui-forge, client/ui-primitives, client/ui-directory-picker-native, api/session-controller file-references extras. (sourceTruncated already present in alpha4.)

## Codemode cleanliness (no trash)
- profiles/codemode/cordis.patch.yml: sessions see exactly TWO gateway tools (search, execute) via http://127.0.0.1:8091/mcp MCP bridge gate; all built-in tool providers disabled; only agent loop + LLM route + gateway.
- Bearer from PARROT_MCP_TOKEN env (token never in file). agent-default-model removed (SDK-session credential lookup). No worker-era pollution.
- The sandbox worker pool (packages/hyperpipe/sandbox/pool.ts) is legit infrastructure present in both branches (30 refs each) — NOT trash; retained.

## Phase 2 — SDK parity gate: PASS
- sdk/client index.ts public exports IDENTICAL across M4/alpha4/canonical; only client.ts differs (9 lines, errorMessage inline vs shared dsh-error).
- sdk/protocol index.ts exports IDENTICAL. JSON-RPC contract compatible.
- super UI imports only public @deepseek-ai/dsh-sdk-client/lib/index.js; canonical SDK == the alpha4 SDK super already runs live.
- Tests (alpha4 tree, deps installed): SDK packages/sdk = 25 files / 503 passed; packages/hyperpipe = 13 files / 124 passed. (deepseek.com model-listing warnings = benign bundled-catalog fallback.)
- Live super UI 200 (already consumes canonical SDK).

## Owner decision flagged for Phase 4 (GUI alignment)
- GUI hyperpipe-dsh-web currently runs M4 (has ste preset, Artifacts, Brave). Canonical=alpha4 DROPS those. Aligning GUI to canonical removes ste.patch.yml/Artifacts/Brave from the GUI.
- The STE compressor plugin itself lives in the app wrapper (ste-converter), separate from the ste.patch.yml preset. If the STE preset is wanted in canonical, that is a selective port — owner call.

## Next
- Phase 3 (super): super already runs alpha4==canonical; re-point updater sdkTree + STUDIO_DSH_SDK_PATH at the monorepo canonical path (or keep live alpha4 tree which IS canonical content). Reversible.
- Phase 4 (GUI): owner decision on feature drop; re-point hyperpipe-dsh-web at canonical; restart; verify.
- GATE: owner review before live Phase 3/4. No live changes made in Phase 1/2 (offline + read-only tests).