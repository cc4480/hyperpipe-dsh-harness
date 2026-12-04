# Upstream patches

Every change made to a Thesys-owned path since the import (`bfa9479`). Regenerate the list with
`git diff --name-only bfa9479..HEAD`. New oui code lives only in `packages/oui-engine/`, `apps/oui/`,
`apps/oui-desktop/` and `planning/`, so it is not listed here. Rows group files by folder.

| path | reason | commit |
| --- | --- | --- |
| `pnpm-workspace.yaml` | Add the `apps/*` glob so oui apps join the workspace (earlier commit `f962ae9` also edited this file for dependency patches) | `f962ae9`, this task's commit |
| `pnpm-lock.yaml` | Dependency patch lockfile update; later, add the `@oui/engine` importer only | `f962ae9`, this task's commit |
| `package.json` | Patch vulnerable root dependencies; run every package's tests in CI | `f962ae9` |
| `docs/package.json` (1 file) | Patch vulnerable dependencies | `f962ae9` |
| `packages/a2ui` (2 files) | Drop script URLs from `open_url` actions; dependency patch | `e92a7d7`, `f962ae9` |
| `packages/assistant-ui` (3 files) | Drop script URLs from `open_url` actions; dependency patch | `e92a7d7`, `f962ae9` |
| `packages/lang-core` (4 files) | Safe `open_url` sink handling; dependency patch | `e92a7d7`, `f962ae9` |
| `packages/react-lang` (3 files) | Safe `open_url` sink handling; dependency patch | `e92a7d7`, `f962ae9` |
| `packages/react-ui` (3 files) | Safe `open_url` sink handling; dependency patch | `e92a7d7`, `f962ae9` |
| `packages/angular-lang` (1 file) | Dependency patch and test script for CI | `f962ae9` |
| `packages/channels` (1 file) | Dependency patch and test script for CI | `f962ae9` |
| `packages/devtools` (1 file) | Dependency patch and test script for CI | `f962ae9` |
| `packages/langchain` (1 file) | Dependency patch and test script for CI | `f962ae9` |
| `packages/observability` (1 file) | Dependency patch and test script for CI | `f962ae9` |
| `packages/observability-cloud` (1 file) | Dependency patch and test script for CI | `f962ae9` |
| `packages/react-headless` (1 file) | Dependency patch and test script for CI | `f962ae9` |
| `packages/server` (1 file) | Dependency patch and test script for CI | `f962ae9` |
| `packages/svelte-lang` (1 file) | Dependency patch and test script for CI | `f962ae9` |
| `packages/vue-lang` (1 file) | Dependency patch and test script for CI | `f962ae9` |
| `.changeset/` (3 files) | Changesets for the `open_url` fix and the MCP SDK peer range | `e92a7d7`, `f962ae9` |
| `.github/` (14 files) | Pin actions to commit SHAs; tighten workflow permissions | `6419764` |
| `examples/app-frameworks` (154 files) | Expand the svelte example with dashboard components and tooling | `8f67e2b` |
| `examples/app-frameworks` (3 files) | Harden the svelte example's share and export routes | `643cd7f` |
