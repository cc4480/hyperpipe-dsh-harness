<p align="center"><img src="../../brand/png/anything-mark-512.png" width="56" alt="Anything"></p>
<!-- caps:hand-written -->

# superagent

**agent-orchestration** · 15 tools (15 unique) · skill `cap-superagent`

**Trigger:** "superagent", "orchestrator status", "steer the loop"

Inspect or steer the dsh-superagent loop: settings, tickets, evals, pause/requeue.

> Not for: Ordinary task tool calls; it is the orchestrator, not a toolbox.

## What it is

dsh-superagent is a proactive coding agent for one GitHub repository, packaged as a
DeepSeek Harness (DSH) bundle. GitHub and, optionally, Feishu events become Triggers; the
main Session assesses them under a Policy; accepted work becomes a Ticket; each Ticket
runs in its own Executor Session and directory and answers in the original conversation,
for example with a pull request. A web panel shows what needs a person.

It is also a way of working: take as little human attention as possible and give as much
value as possible. It acts only when asked or when a rule the team wrote allows it, and
speaks only when someone must act or can use a result.

This is research code from DeepSeek's prototype repository, adapted for publication. It
is not an official DeepSeek product and not production-ready: review and adapt it before
using it in your own environment.

## Repo location and origin

| | |
|---|---|
| checkout | `/home/celos/super-anything/repos/superagent` |
| origin | `https://github.com/deepseek-ai/dsh-superagent-prototype.git` |
| package | `dsh-superagent` (private, MIT) |
| capability entry | `superagent` in `.mcp-cli-bridge/capability-map.json` |
| gateway shim | `.mcp-cli-bridge/codemode/superagent-bridge.mjs` |
| upstream config | `.mcp-cli-bridge/codemode/upstreams.json` → `servers.superagent` |

The checkout is the live source and its working tree may carry local modifications.
Check `git status` there before assuming behavior matches the upstream commit.

## Runtime architecture

```text
GitHub / Feishu / manual panel input
              │ Triggers
              ▼
┌──────────────────────────── DSH profile ─────────────────────────────┐
│ dsh-superagent plugin                                                │
│                                                                      │
│  Runtime ──► Engine ──► Store (SQLite under stateDir)                 │
│     │          │  ▲                                                  │
│     │          │  └── Policy (gate, admission, revalidation)         │
│     │          ├──► main Session ──► orchestrator_* tools            │
│     │          └──► Executor ──► one Session + directory per Ticket  │
│     │                                                                │
│  loopback bridge 127.0.0.1:9401                                       │
│    GET /tools      POST /call      POST /work                         │
└───────────────────────────────┬──────────────────────────────────────┘
                                │ HTTP + Bearer token (loopback only)
                                ▼
        superagent-bridge.mjs (stdio MCP shim, spawned by the gateway)
                                │ MCP
                                ▼
        code-mode gateway ──► codemode.search / describe / execute
                                │
        Studio UI (:3456) ── /api/superagent   [planned: currently 404]
                           └─ Superagent panel [planned]
```

The bridge is owned by the DSH process that loads the plugin; it closes when the plugin
is disposed. The gateway shim is a separate, short-lived stdio process that lists the
bridge's tools at startup and forwards each MCP tool call to `POST /call`.

## Bridge protocol

All routes require `Authorization: Bearer <token>`; the listener binds
`127.0.0.1` and refuses non-loopback clients. Unknown paths answer 404 after
authentication, and request bodies are capped at 1,000,000 bytes.

| route | body | success | notes |
|---|---|---|---|
| `GET /tools` | – | `200 {tools:[{name,description,parameters}]}` | main-Session tool scope; `503 {ok:false,error:"The main Session is not loaded"}` before the main Session is up |
| `POST /call` | `{name, args}` | `200 {ok:true,value}` | runs one tool in the main Session's scope; 400 for a malformed body, 500 for a tool error (60 s deadline), 503 without a main Session |
| `POST /work` | `{title?, text}` | `200 {ok:true,value:{ticketId}}` | starts local work the way the panel form does; `text` must be non-empty; 400 for invalid input |

Observed against the running bridge on 2026-12-07:

- no token → `401 {"ok":false,"error":"A bearer token is required"}`
- `GET /tools` with the token → `503 {"ok":false,"error":"The main Session is not loaded"}`
  (the bridge process is listening, but its main Session is not loaded yet)
- `POST /work {}` with the token → `400 {"ok":false,"error":"text must be a non-empty string"}`
- unknown path with the token → `404 {"ok":false,"error":"Not found"}`

The token is `SUPERAGENT_BRIDGE_TOKEN` under `servers.superagent.env` in
`upstreams.json`; it is also configured as `bridgeToken` in the DSH profile. Never print
or paste it.

## Gateway tools

The gateway exposes the bridge's main-Session tools whose names start with
`orchestrator_` (14 in this checkout), plus its own `superagent_start_work` (15 in all). The
shim registers each orchestrator tool verbatim and forwards its arguments to `POST /call`; argument names and required fields are described in the
tool description because MCP schemas are registered loosely.

| group | tools |
|---|---|
| read | `orchestrator_read` |
| routing and evals | `orchestrator_route`, `orchestrator_eval`, `orchestrator_eval_read`, `orchestrator_eval_decide` |
| tickets and triggers | `orchestrator_ticket_retry`, `orchestrator_ticket_request_status`, `orchestrator_ticket_note`, `orchestrator_trigger_requeue` |
| replies and threads | `orchestrator_reply`, `orchestrator_thread_unsubscribe` |
| settings and prompts | `orchestrator_settings_save`, `orchestrator_policy_sync`, `orchestrator_prompts_save` |
| local work | `superagent_start_work` (shim-only: `{ text, title? }` to `POST /work`, creates a ticket) |

`orchestrator_read` is the safe first call: pass `resource` (for example `settings`,
`tickets`, `threads`, `prompts`) plus optional `offset` and `limit`. The shim retries
`GET /tools` for up to 40 s at startup (override with `SUPERAGENT_BRIDGE_RETRY_MS`) and
starts with zero tools if the bridge never answers.

The `autonomy-anything` app overlaps: it queues goals and drives this loop, and uses
`POST /work` when the bridge provides it.

## Studio API and UI surfaces

The Studio server (`ui/`, Next.js, default `http://127.0.0.1:3456`) is being extended with
a Superagent surface:

| surface | state |
|---|---|
| `GET /api/superagent` | planned; returns HTTP 404 until the route lands |
| Superagent panel | planned; no dedicated panel component yet |
| `SuperagentTicketCard` | exists: renders a ticket's id, title, status, worker, summary and updated time, with Inspect and Verify actions |
| `AutonomyStatusPanel` | exists and is already used for superagent/autonomy status in chat and starters |

The smoke test treats a missing Studio route as `SKIP`, not a failure, so it stays green
while those layers are implemented in parallel.

## Start and stop

In the checkout, the service script manages one DSH profile (default `superagent`):

```sh
scripts/dsh-superagent start     # runs dsh --profile superagent in tmux, waits for ready
scripts/dsh-superagent status    # process ids, health, setup problems
scripts/dsh-superagent stop      # graceful shutdown
scripts/dsh-superagent restart
```

`status` exits 0 when normal, 1 when stopped/duplicated/unreachable, 2 when a component
reports an error, and 3 when setup is still required.

In this workspace the plugin runs inside the DSH `web` profile with
`DSH_HOME=/home/celos/super-anything/.dsh-standalone/home` and the panel on port 7777.
That profile sets `bridgePort: 9401` and a `bridgeToken`; the bridge exists only while
that DSH process is running. Stopping the DSH process (or disabling the plugin) closes
it. The gateway needs no separate start: code-mode spawns the shim from the
`servers.superagent` entry in `upstreams.json` (`transport: stdio`, `enabled: true`).

To check the bridge from a shell, read the token without echoing it:

```sh
TOKEN=$(jq -r '.servers.superagent.env.SUPERAGENT_BRIDGE_TOKEN' \
  .mcp-cli-bridge/codemode/upstreams.json)
curl -s -H "Authorization: Bearer $TOKEN" http://127.0.0.1:9401/tools | jq .tools
```

## Version pins

**Package version:** `0.1.0`

| pin | value |
|---|---|
| package | `dsh-superagent@0.1.0` (private) |
| Node engines | `^22.19.0 || >=24.0.0` |
| DSH engines | `^0.2.3-alpha.4` |
| package manager | `pnpm@11.7.0` |
| runtime deps | `proper-lockfile@4.1.2`, `zod@4.4.3` |
| key peers | `@deepseek-ai/cordis@4.2.0-alpha.3`, `@deepseek-ai/schemastery@3.20.0-alpha.3`, `dsh-*` at `^0.2.3-alpha.4` |

Upgrades require `pnpm check` (typecheck, tests, build) in the checkout, then a restart of
the DSH profile. A database migrated by a newer version cannot be opened by an older one;
back up `<stateDir>/orchestrator.sqlite` first.

## Troubleshooting

| symptom | cause and fix |
|---|---|
| bridge returns 401 | token mismatch: compare `bridgeToken` in the DSH profile with `servers.superagent.env.SUPERAGENT_BRIDGE_TOKEN` in `upstreams.json` |
| bridge returns 503 "The main Session is not loaded" | the plugin is up but its main Session is not loaded yet; open the DSH panel or restart the profile, then retry. The gateway shim retries for 40 s |
| connection refused on 9401 | the bridge is off: plugin not running, `bridgeToken` unset, or a different profile without the plugin |
| log says "could not listen on 127.0.0.1:9401" | another DSH process already owns the port; stop the duplicate instance |
| gateway has zero superagent tools | the bridge was not ready when the shim started; restart the gateway session after the bridge is up |
| `POST /call` returns 500 | the tool itself failed; the `error` field carries its message |
| `/api/superagent` returns 404 | the Studio route has not been implemented yet |
| `pnpm check` fails after an upgrade | the checkout's Node version must satisfy `engines.node`, and DSH must satisfy `engines.dsh` |

## Known gaps

- The Studio API route `/api/superagent` and a dedicated Superagent panel are not built
  yet; the UI today has the ticket card and the shared autonomy/superagent status panel.
- The bridge's `/tools` could not be listed at the time of writing because the main
  Session was not loaded; the 14-tool count comes from the capability map and the
  tool definitions in the checkout, not from a live listing.
- The capability map's `docs` path still points at
  `/home/celos/anything-suite/dsh-superagent-prototype/README.md`, while the repo now
  lives at `/home/celos/super-anything/repos/superagent`.
- The bridge publishes the whole main-Session tool scope; only the gateway shim filters
  it down to `orchestrator_*` tools.
- The bridge has no TLS and no rate limiting; it relies on loopback binding plus the
  bearer token.
- `POST /work` has no idempotency key, so a retried request can start duplicate work.
- This is a research prototype: expect incomplete features and inconsistent engineering
  practices, and review changes before relying on them.

---

[![](https://img.shields.io/badge/powered_by-dsh-4D6BFE?style=flat-square&logo=deepseek&logoColor=white)](https://github.com/deepseek-ai/deepseek-harness)
