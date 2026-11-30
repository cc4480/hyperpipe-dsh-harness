# Understand Anything MCP — build + handshake evidence

Capability root: this directory (repo tree copied without node_modules).

## Toolchain
- node: /home/celos/.nvm/versions/node/v22.23.5/bin/node (v22.23.5)
- pnpm: 10.6.2, fetched by corepack into `<cap>/.corepack` (no system-wide install)
- `<cap>/.bin/pnpm` is a shim that pins corepack to pnpm@10.6.2; it is what the
  viewer build's nested `pnpm --filter ...` calls resolve to.

## Build
    export PATH=/home/celos/.nvm/versions/node/v22.23.5/bin:$PWD/.bin:$PATH
    export COREPACK_HOME="$PWD/.corepack"
    corepack pnpm@10.6.2 install --frozen-lockfile --store-dir "$PWD/.pnpm-store"
    pnpm --filter @understand-anything/skill build
    pnpm --filter understand-anything-viewer build   # builds core + dashboard, embeds viewer/dist

Result: 662 packages, node_modules = 687 MB (capability total 786 MB; `.pnpm-store`/npm cache removed after install). `prepare` hook built core@dist.
- understand-anything-plugin/packages/core/dist/index.js
- understand-anything-plugin/dist/index.js                  (@understand-anything/skill)
- understand-anything-plugin/packages/mcp/bin/understand-anything-mcp.mjs (plain ESM, no build)
- understand-anything-plugin/packages/viewer/dist/index.html
- understand-anything-plugin/packages/viewer/bin/dist/staleness.js

## Handshake
From the capability root, newline-delimited JSON-RPC on stdin:

    {initialize id:1} / {notifications/initialized} / {tools/list id:2}
    {tools/call id:3 understand_status {}}

Evidence: probes/handshake.jsonl (stdout) and probes/handshake.err (stderr).
Server: name=understand-anything version=2.9.7, protocol 2024-11-05.
Tools (6): understand_status, understand_search, understand_explain,
understand_diff, understand_onboard, understand_dashboard.

## Knowledge graph dependency
All six tools call requireGraph(). Without `<project>/.ua/knowledge-graph.json`
they return an isError text result ("No knowledge graph found ... Run /understand
analysis"), not a crash. understand_dashboard additionally needs the viewer build
(present). understand_diff/status freshness also use `git`; missing git only
degrades freshness, except understand_diff which reports a git error.

## Absolute paths
No file under the capability contains the original source-repo absolute path
(grep 0 hits, excluding .git) and no symlink in the tree is absolute.
