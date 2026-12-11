# Autonomy Anything

The missing intake for `dsh-superagent`: a goal queue, an armed/observe gate, and a
loop that turns queued goals into tickets through the superagent loopback bridge.

It exists because superagent's 14 orchestrator tools can *route* work but nothing in
the tool surface can *create* a trigger. The panel's "local work" form can, behind the
DSH web auth; the loopback bridge (bearer token, `127.0.0.1:9401`) is the programmatic
path. This app uses that path and adds the queue and the loop around it.

## Safety model

- **observe (default):** every submit path only reports what it would do.
- **armed:** submits are allowed, but a direct `autonomy_submit` still needs `confirm: true`.
- **loop:** only ticks when armed; at most `max_in_flight` (1-5) submitted goals.
- Nothing here changes superagent's policy, prompts or sources, and nothing bypasses its
  admission gate — a ticket created through `/work` is the same local-work ticket the panel creates.

## Tools

| tool | what it does |
|---|---|
| `autonomy_status` | mode, queue counts, loop state, bridge connection (paused, eval mode, tickets) |
| `autonomy_config` | read/set mode (observe/armed), max_in_flight, interval_s |
| `autonomy_queue` | add / list / clear goals (adding never submits) |
| `autonomy_submit` | submit one goal now (armed + confirm required) |
| `autonomy_verify` | record a verification result; patch goals stay flagged until it passes |
| `autonomy_loop` | start / stop / status / tick the interval loop |

## Hardening

- `max_ticks` (default 20): the loop stops at the cap and reports `halted`.
- `repeat_limit` (default 5): the same goal text submitted that many times halts the loop.
- `requires_verification`: a goal stays in `queue.unverified` until `autonomy_verify` records `passed: true`.
- Every arm event is appended to `state/arm-log.jsonl` with `at`, `actor`, `source`; nothing else can arm.

State lives in `state/` (gitignored): `config.json`, `queue.jsonl`.

## Activation (two files, one restart)

1. **Bridge work route** — `dsh-superagent` has no `POST /work`. Apply
   `patch/0001-bridge-work-route.patch` to the plugin checkout
   (`~/parrot-ai/dsh-superagent`), then rebuild (`pnpm build`).
2. **Worker tools** — add the `patch/worker-codemode.yml` entry inside the
   `dsh-superagent-worker-preset` plugin list in `cordis.patch.yml`, so workers see the
   637-tool codemode gateway.
3. Restart the profile that runs superagent. Until then the app works in observe mode
   and `autonomy_submit` returns the fix message.

`patch/apply.sh` performs steps 1-2 with backups and prints the restart instruction.

If the checkout cannot build (`tsdown` fails on a missing module such as `unrun`), the
work route is patched directly into the built `lib/index.js` as well; keep source and
bundle in sync until the build toolchain is repaired.

## Run

```sh
node src/server.mjs          # MCP over stdio
node test/smoke.mjs          # mock bridge: gate, queue, cap, direct submit
```

Environment: `SUPERAGENT_BRIDGE_URL` (default `http://127.0.0.1:9401`),
`SUPERAGENT_BRIDGE_TOKEN`, `AUTONOMY_STATE_DIR`.
