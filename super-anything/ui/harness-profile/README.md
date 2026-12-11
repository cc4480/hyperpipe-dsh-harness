# dsh profile: studio

The dsh profile the OpenUI Studio bridge (`ui/src/lib/harness.ts`) launches
its SDK runtime under. It composes:

- `@deepseek-ai/dsh-base` — the stock harness base (sessions, agent loop, DeepSeek model adapter).
- `@deepseek-ai/dsh-sdk-app` — the SDK application bundle: the stdio
  JSON-RPC server (`@deepseek-ai/dsh-sdk-jsonrpc-server`) the Studio
  server's `DeepSeekHarness` client drives. No web server, no HTTP ports:
  the runtime is a child process of the Studio server.

The Super-Anything tool surface is added by `cordis.patch.yml`, which
registers the code-mode gateway (`@deepseek-ai/dsh-mcp-manager/server`
speaking stdio MCP to `.mcp-cli-bridge/codemode/server.js`). That gateway is
the single routing layer for every capability app and binary layer
(binbridge, binary-anything, CLI-Anything, skarn), so the profile needs no
separate tool-binary bundle.

## Install (coordinator, at deploy time)

```sh
cp -r ui/harness-profile ~/.dsh/profiles/studio
cd ~/.dsh/profiles/studio && pnpm install   # resolves the link: dep
```

`cordis.patch.yml` registers the Super-Anything code-mode gateway
(`.mcp-cli-bridge/codemode/server.js`, stdio MCP) with the harness through
a `@deepseek-ai/dsh-mcp-manager/server` row, so the agent gets
`mcp__codemode__{search,execute,status,describe,refresh}`. Before use, edit
the three paths in that file to your checkout: `command` (an absolute Node
>= 22 binary, e.g. `$(command -v node)`), `args[0]` and `cwd`
(`<super-anything>/.mcp-cli-bridge/codemode[/server.js]`). Note the row must
sit under `- insert:`; a bare row is treated as an override of an existing
entry and fails with `patch: entry "mcp-server-codemode" not found`. Check
the result with `DSH_HOME=~/.dsh dsh --profile studio --dump-config` (no
`dsh:` warning, row present) and by confirming the `mcp__codemode__*` tools
appear in a session's `request/header` tools list.

Then start Studio (from `ui/`) under Node 24 with:

```sh
STUDIO_AGENT_BACKEND=harness STUDIO_DSH_PROFILE=studio npm run start
```

## Notes

- The DeepSeek API key is NOT configured here or in Studio. It lives in
  the harness's own credential store under `~/.dsh` and is entered in the
  dsh app, per the HyperPipe design rule ("nothing reads a key from files
  in this project"). Studio never sees it.
- Sessions persist under `~/.dsh/sessions/` alongside the web/superagent
  profiles' sessions; Studio thread ids are `studio-<sha256[:32]>` of the
  thread's first user message.
- If this profile is absent, the bridge fails its first turn with a clear
  harness-start error (SSE error frame) — it does not fall back silently.
  `STUDIO_DSH_PROFILE=sdk` runs the stock SDK profile (dsh-base tools
  only, no HyperPipe binaries) for comparison.
