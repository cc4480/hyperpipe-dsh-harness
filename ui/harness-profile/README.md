# dsh profile: studio

The dsh profile the OpenUI Studio bridge (`ui/src/lib/harness.ts`) launches
its SDK runtime under. It composes:

- `@deepseek-ai/dsh-base` — the stock harness base (sessions, agent loop,
  DeepSeek model adapter).
- `@deepseek-ai/dsh-sdk-app` — the SDK application bundle: the stdio
  JSON-RPC server (`@deepseek-ai/dsh-sdk-jsonrpc-server`) the Studio
  server's `DeepSeekHarness` client drives. No web server, no HTTP ports:
  the runtime is a child process of the Studio server.
- `@local/parrot-gateway-mcp` — the SAME bundle the live `web` profile
  loads (linked from `../web/parrot-gateway-mcp`, not copied): the
  HyperPipe tool surface — `@deepseek-ai/dsh-tool-binaries` (the curated
  `bin_*` host binaries) and the agent presets with the `ptc` default, so
  sessions work in Code Mode (`run_code` programs calling `tools.*`).

## Install (coordinator, at deploy time)

```sh
cp -r ui/harness-profile ~/.dsh/profiles/studio
cd ~/.dsh/profiles/studio && pnpm install   # resolves the link: dep
```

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
