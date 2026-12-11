# Phase 0 Receipt — DSH Dedup Discovery (read-only)

Date: 2026-12-11. Tree: tree-07994b740f591f17. No live changes. Scratch clone: /home/celos/dsh-dedup-scratch (kept for Phase 1).

## Merge-base & history
- merge-base(openui-dsh-plugin, alpha4-codemode) = NONE. Unrelated histories (independent squashed imports).
- M4 root f5103e8d 'import: dsh 0.2.3-alpha.3 source'; 30 commits.
- alpha4 root 7c948ef8 'pristine dsh 0.2.3-alpha.4 base (upstream da0d9842, tree 7af73082)'; 22 commits.
- Raw diff M4->alpha4 (packages, excl lib/node_modules): 2985 files, +101193/-28283; 497 A, 67 D, 2387 M, ~30 R. BULK = upstream alpha.3->alpha.4 evolution, NOT custom work.
- => A git merge is NOT clean (unrelated histories). Reconcile by FEATURE-LEVEL PORT.

## Shared fork work (parallel commits on BOTH bases)
OpenUI fence + Svelte 112 renderer bundle; dsh-openui-renderer skill; tool-fs-hashline (pc_read/search/edit, LINE#HASH); hyperpipe-context + tool-binaries; MCP3 sidecar + sandbox/codemode hosts + 4.2 gates; openui component-library schema; tsconfig codemode/sandbox; Cordis Context fix; Dec-8 snapshot. Present in both (different commit ids, same subjects).

## M4-unique (PORT to canonical) — 67 files
- Brave search: client/ui-settings-brave-search (23) + web/web-search-brave (15) = 38.
- Artifacts plugin: client/ui-artifacts (16).
- Session fixes: core/session (5) + web/tool-web sourceTruncated (2) + api/session-controller file-references (2) = 9.
- ste preset: bundle/web-app/presets/ste.patch.yml (1).
- Misc: experimental/client-ui-forge (1), client/ui-primitives (1), client/ui-directory-picker-native (1).
- Commits: c1faf73e (Artifacts+profile harden), f8449542 (Brave/STE-compressor-v3/stable-launch-token/article-extraction), 715d7abc (v03 sidecar suite), 9b2f08ca (review exemption), 6a096ee5 (M4 sourceTruncated).

## alpha4-unique (KEEP as canonical base)
- Codemode SDK-session profile: profiles/codemode; commits 964b4cfb (:8091 MCP bridge gate, search+execute only), 8eaf7e51 (!!js auth header, disable mcp-resources), 6a80cf05 (bundle dsh-sdk-app), 0bd6b6b7 (serve SDK sessions, drop headless/agent-default-model), e8c1aa5e (disable tool-schedule/cordis/present).
- alpha.4 rebase adaptations: 2f598357 (tsconfig paths), 8df2972b (hashline build wiring), f5d2719a (Session.fromData/ArraySessionData, foldSurface->dsh-session-store), 05f63003 (pnpm-lock), c1e3961d (versions->alpha.4).
- This profile is what super-anything consumes; MUST remain intact.

## SDK / protocol contract (compatibility)
- sdk/client index.ts public exports IDENTICAL (DeepSeekHarness, HarnessSession, validatedSessionEvent, RunOptions, NotificationSubscription, JsonRpcResponseError).
- sdk/client src: ONLY client.ts differs (9 lines): M4 inline errorMessage() vs alpha4 import from shared @deepseek-ai/dsh-error. Functionally equivalent.
- sdk/protocol index.ts exports IDENTICAL. => JSON-RPC contract compatible across trees.
- super UI imports only public @deepseek-ai/dsh-sdk-client/lib/index.js; no internal session-API usage.

## Backend map (super-anything)
- SDK client: STUDIO_DSH_SDK_PATH -> alpha4 packages/sdk/client/lib/index.js (runtime load by anything-ui).
- Standalone surface: .dsh-standalone (exists); superagent bridge repos/superagent/scripts/studio-start.sh, DSH_HOME=.dsh-standalone/home, detached (no unit).
- Codemode gateway: .mcp-cli-bridge/codemode (.catalog.json); profile gate :8091 MCP, helper :8090.
- GUI: hyperpipe-dsh-web runs full M4 checkout apps/cli web :3080 (unmanaged by updater; P5).

## Canonical recommendation (refined)
Base = alpha4-codemode (newer upstream alpha.4 + codemode SDK-session profile super needs + shared fork work already present). PORT M4-unique features (Brave, Artifacts, ste preset, session/file-references/sourceTruncated, ui-forge/primitives/directory-picker) onto it -> canonical/alpha4-openui. Method: cherry-pick/feature-port + alpha.4 API adaptation, NOT git merge.

## Risks for Phase 1
- M4 features written against alpha.3 may need alpha.4 adaptation (Session construction, dropped export subpaths, tsconfig paths). Brave/Artifacts packages must build under alpha.4 wiring.
- Keep profiles/codemode intact (super dependency).
- sourceTruncated already in both; verify the M4 tool-web fix is the newer variant.

## GATE
Owner reviews this delta before Phase 1. No live changes until Phase 2 parity gate passes. Credential rotation remains aside; Phase 0 sign-off gate untouched.