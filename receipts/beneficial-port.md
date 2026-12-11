# Beneficial Port Receipt — 3 packages M4 (alpha.3) -> canonical alpha4

Date: 2026-12-11. Tree: tree-07994b740f591f17. Task: beneficial-port. Agent: beneficial-port (parent: lead).
Target: /home/celos/hyperpipe-monorepo/hyperpipe-dsh-harness/ (alpha4 base, HEAD be6a317a2). Source: /home/celos/Desktop/hyperpipe-dsh-app/hyperpipe-dsh-harness/ (alpha.3).

Result: OK

Facts:
1. Ported packages (sources byte-identical to M4, verified diff -r excluding node_modules/lib/package.json):
   - packages/client/ui-artifacts (durable artifacts store + Artifacts sidebar tab; host half artifact-store + browser half).
   - packages/client/ui-settings-brave-search (Brave settings card, 8 locales: de en es fr ja pt ru zh).
   - packages/web/web-search-brave (Brave Search provider for ctx.web seam; 8 locales; deps only @deepseek-ai/schemastery).
   - Only manifest change: version 0.2.3-alpha.3 -> 0.2.3-alpha.4 in all three package.json files.
   - No source-code adaptation was needed: every alpha.3 API the packages use exists unchanged in alpha4 (verified: ctx.web WebSearchProvider/Request/Result/Source/WebError; credentials credentialRef/credentialRefConfigured/resolveCredentialRef/isCredentialRefName; launch-environment createLaunchEnvironmentSnapshot; client-store createSnapshotStore/ObservableSnapshot; ui-slots InjectFace/PropsLocale/PropsRuntime/resolveSlotLabel; ui-sidebar-right SidebarRightTabDefinition; ui-primitives GuideArtworkFiles/SettingsForm*/SettingsSecretField; ui-renderer SlotRegistry; locale LocaleRuntime/TranslateNS; workspace-changes/types WorkspaceChangesSummary + /types export subpath; test-runtime RemoteError/TestRemote/stubConfigForm/bindSnapshotSelector). Session.fromData/ArraySessionData are not used by these packages.
2. Wiring replicated EXACTLY from M4:
   - tsconfig.client.json: +./packages/client/ui-artifacts/tsconfig.client.json (after ui-deliverables, line 136); +./packages/client/ui-settings-brave-search (after ui-settings-agent-loop, line 168).
   - tsconfig.host.json: +./packages/web/web-search-brave (after web-search-deepseek, line 647; matches M4 line 624). M4 does NOT reference ui-artifacts host half in the host aggregate; replicated as-is (its lib/types host emit comes from its own package solution).
   - packages/bundle/web-app/package.json: +@deepseek-ai/dsh-client-ui-artifacts, +@deepseek-ai/dsh-client-ui-settings-brave-search, +@deepseek-ai/dsh-web-search-brave, all workspace:*, same alphabetical positions as M4.
   - packages/bundle/web-app/cordis.patch.yml: ui-artifacts entry + comment after ui-deliverables; ui-settings-brave-search entry after ui-settings-web-search; web-search-brave '- insert:' block + BRAVE_API_KEY comment after tool-web disabled. Blocks copied byte-for-byte from M4 (M4 lines 432-436, 553-554, 682-686). YAML parses (yaml@2.9.0, custom !!js tag handled); all 3 ids present; 28 top-level entries. M4 ste-compressor block NOT ported (app-wrapper specific, out of scope).
3. alpha4 alias-gate adaptation (tsconfig.base.json): alpha4 requires an explicit path alias per workspace package (scripts/gen-tsconfig-paths.ts gate). Added hand-written aliases ui-artifacts + ui-artifacts/client and ui-settings-brave-search + ui-settings-brave-search/client (generator cannot map names differing from directory). Added generated-region alias dsh-web-search-brave manually in sorted position because the generator refuses to write while pre-existing drift exists (see 6). M4 had only the bare brave-search alias and no ui-artifacts alias; alpha4 gate requires both.
4. Build (all in canonical component; pnpm 11.28.5, node v22.23.5, typescript 6.0.3 via tsc-compat):
   - pnpm install: EXIT=0, 51.2s, workspace links for all 3 packages present in packages/bundle/web-app/node_modules/@deepseek-ai/.
   - tsx scripts/generate-typert.ts: 53 Typert artifacts, 14.8s (required before tsc; first raw tsc run without it produced 1130 tree-wide errors, 835 ClientRemote/TypertRemote-related — pipeline order, not port defects).
   - tsc-compat -b tsconfig.client.json: EXIT=0, 0 errors (full client solution incl. both ported client packages).
   - tsc-compat -p tsconfig.client.json: EXIT=0, 0 errors (aggregate check mode named by the task).
   - tsc-compat -b packages/client/ui-artifacts/tsconfig.host.json packages/web/web-search-brave/tsconfig.json packages/experimental/webworker-runtime/tsconfig.json: EXIT=0, 0 errors.
   - tsdown bundles: ui-artifacts lib/index.js + lib/client.js (10.67 kB, gzip 3.85 kB) + maps; ui-settings-brave-search lib/index.js (0.56 kB) + lib/client.js (11.91 kB, gzip 4.71 kB) + maps; web-search-brave lib/index.js (13.73 kB, gzip 4.84 kB). web-search-brave has no tsdown.config.ts (as in M4); built via a temporary config replicating root tsdown semantics (entry lib/types/index.js, esm/node/es2024, fixedExtension:false, dts:false, clean:false), removed after the run; no residual files.
5. Tests: ./node_modules/.bin/vitest run packages/client/ui-settings-brave-search packages/web/web-search-brave -> EXIT=0, Test Files 5 passed (5), Tests 89 passed (89), 0 failed, 7.47s. Breakdown: web-search-brave settings.spec.ts 11 + brave.spec.ts 48 = 59; ui-settings-brave-search apply.client.spec.ts 6 + controller.client.spec.ts 18 + card.client.spec.tsx 6 = 30. ui-artifacts ships no tests in M4 (none ported).
6. Pre-existing canonical issues found (NOT caused by the port, NOT fixed):
   - verify-tsconfig-paths fails: no alias maps @deepseek-ai/dsh-hyperpipe-codemode and @deepseek-ai/dsh-hyperpipe-sandbox (drift present at HEAD be6a317a2).
   - apps/web/src/preview.ts imports dsh-experimental-webworker-runtime/client whose types are emitted by no solution reference; cleared by building that package's own tsconfig (build action only, no source edit).
   - pnpm --filter multi-package 'run bundle' hits ERR_PNPM_TASK_CYCLE (ui-artifacts <-> ui-settings-brave-search via shared deps); worked around by per-package tsdown runs.
   - Engine warning: repo wants node ^24.22.3 || >=26.13.1; environment runs v22.23.5. All steps passed regardless.
7. Diff review: git diff --stat = 6 files changed, 129 insertions(+), 0 deletions (cordis.patch.yml +15, web-app/package.json +3, pnpm-lock.yaml +103, tsconfig.base.json +5, tsconfig.client.json +2, tsconfig.host.json +1) plus 3 new untracked package directories. No git commit/push performed (lead owns commits). No live service, live alpha4 tree, app checkout, or credential touched. No sandbox escalation used.

Cause: NONE (initial 1130-error client build was caused by missing Typert generation step; resolved by running scripts/generate-typert.ts before tsc, per canonical pipeline).

Not checked: full host aggregate build (tsc-compat -b tsconfig.host.json) and full root tsdown workspace pass; live GUI runtime load of the 3 plugins; e2e/snapshot/coverage gates; verify-tsconfig-paths gate (fails on pre-existing hyperpipe drift); runtime Brave API calls (no key used).

Evidence logs: /tmp/port-install.log, /tmp/port-typert.log, /tmp/port-client-build.log (pre-typert), /tmp/port-client-build2.log, /tmp/port-client-build3.log (green), /tmp/port-host-build.log, /tmp/port-client-check.log, /tmp/port-bundle-artifacts.log, /tmp/port-bundle-brave-ui.log, /tmp/port-bundle-brave5.log, /tmp/port-vitest.log.