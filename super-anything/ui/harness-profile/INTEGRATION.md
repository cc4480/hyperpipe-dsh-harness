# OpenUI Studio × HyperPipe harness — staged integration

Staged 2026-12-04 (slice 2, corrected target). Everything below is IN the
super-anything/ui tree on Parrot, build-verified with the app's own
`npm run build`, and NOT launched. Pre-change originals are backed up on
Parrot at /tmp/studio-premerge-backup.tar (src/agent.ts, next.config.ts,
package.json, .env.example).

## What changed

| File | Change |
|---|---|
| `src/lib/harness.ts` | NEW — the bridge: singleton `DeepSeekHarness` SDK client; Studio thread → harness Session mapping; AGENTS.md OpenLang hand-off; `assistant/message` event → text forwarding. |
| `src/agent.ts` | The seam. Default backend is now the harness: `createSuperAnythingGraph()` returns a drop-in whose `stream()` emits the exact LangGraph "messages" SSE encoding the page's `langGraphAdapter` parses, fed by a harness session turn. The legacy LangGraph agent is kept verbatim behind `STUDIO_AGENT_BACKEND=langgraph`. `hasLlmConfig()` returns true in harness mode (no LLM key lives in Studio anymore). |
| `harness-profile/` | NEW — the `studio` dsh profile definition (package.json + cordis.yml + README): bundles dsh-base + dsh-sdk-app + @local/parrot-gateway-mcp (the HyperPipe tool surface, linked from the web profile — not copied). Install: `cp -r` to `~/.dsh/profiles/studio` + `pnpm install` there. |
| `next.config.ts` | UNCHANGED in the final staging (an earlier draft added the SDK client to `serverExternalPackages`; dropped with the file: dependency — see the build note below). |
| `package.json` | UNCHANGED in the final staging. The SDK client is loaded by absolute path at runtime (`STUDIO_DSH_SDK_PATH`, default the harness checkout's built `lib/index.js`), NOT via a dependency. |
| `.env.example` | Documents the STUDIO_DSH_* / DSH_HOME variables (no secrets). |

**Build note (why no file: dependency):** the first staged build declared
`"@deepseek-ai/dsh-sdk-client": "file:/home/celos/hyperpipe-dsh/..."`, which
installs as a symlink into the harness monorepo. That build wedged in
`next build`'s "Creating an optimized production build" phase — 1s of CPU
in 11 minutes, threads parked, read bytes trickling (~80KB/s) — consistent
with Turbopack crawling the monorepo through the symlink, while the pristine
tree's baseline build compiled in 2.6 min. The staged fix removes the
dependency entirely: `src/lib/harness.ts` dynamic-imports the client's
built entry by absolute file URL. From its real location, the client's own
`import.meta.resolve('@deepseek-ai/dsh/package.json')` launch resolution
works exactly as inside the monorepo (verified in
packages/sdk/client/src/launch.ts).

## How a Studio chat turn flows (harness mode)

1. Browser → `POST /api/chat {messages}` (unchanged contract).
2. Route → `createSuperAnythingGraph().stream(...)` (unchanged call shape).
3. The shim derives the harness Session id (`studio-<sha256 of first user
   message>`), ensures the Studio workspace AGENTS.md holds the generated
   OpenUI prompt + harness addendum, and runs the turn on the shared SDK
   runtime (profile `studio`, DSH_HOME `~/.dsh`, cwd = the workspace).
4. Harness `session.event` notifications stream back; each
   `assistant/message` event's text is line-split into LangGraph
   `event: messages` SSE frames (`[AIMessageChunk dict, metadata]`), the
   exact `toEventStream` encoding. Errors become the encoder's
   `event: error` frame.
5. The page renders the frames with the unchanged langGraphAdapter +
   Studio library — the harness's OpenLang renders natively.

## Auth

No dsh web token/cookie is involved: the SDK runtime is a child process
of the Studio server speaking stdio JSON-RPC (local process trust). The
DeepSeek API key stays in the harness's credential store under ~/.dsh,
entered in the dsh app; Studio code never reads it and nothing
credential-shaped reaches the browser.

## Deploy checklist (coordinator)

1. Install the profile: `cp -r ui/harness-profile ~/.dsh/profiles/studio && cd ~/.dsh/profiles/studio && pnpm install`.
2. Start Studio under Node 24 (the SDK child inherits `process.execPath`;
   dsh requires Node ^24.22.3): `cd ui && npm run start` (port 3456).
3. First-turn smoke: send a chat message; expect a harness session
   `studio-*` under ~/.dsh/sessions and OpenLang back in the UI.
4. Watch items: (a) the generated OpenUI prompt vs the agent-instructions
   65,536-byte cap in the gateway presets — if the harness truncates,
   raise maxBytes in a studio cordis.patch.yml row; (b) ask-user questions
   from SDK sessions have no UI bridge in v1 (the harness turn surfaces
   them as tool activity, not a Studio prompt); (c) aborting a Studio
   request does not cancel the harness turn server-side in v1.
