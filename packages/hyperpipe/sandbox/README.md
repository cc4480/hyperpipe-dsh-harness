# @deepseek-ai/dsh-hyperpipe-sandbox

Host half of HyperPipe-MCP3 v0.3's OS-confined Code Mode worker
(blueprint `§2` row 4, protocol spec `§3.1`).

It registers `ctx.hyperpipeSandbox`: a **pre-warmed pool of confined Python
workers** that execute async Python bodies against injected `tools.*`
functions and return a result, a pause point, or a classified failure. The
Python side is the vendored sidecar at
[`services/hyperpipe-mcp3`](../../../services/hyperpipe-mcp3/README.md); this
package never re-implements it — it speaks its wire protocol and pins its
version.

```
            ┌────────────────────────── dsh (Node, this package) ──────────────────────────┐
script ───▶ │ execute({ code, invoke })  →  WarmWorkerPool.acquire()  (queue pop, ~4 µs)    │
            │        │                              │                                      │
            │        │  {"code": "..."}\n          │  {"kind":"tool","name":...,"args":...}│
            │        ▼                              ▲                                      │
            │   bwrap --unshare-net python3 -I -u hyperpipe_worker.py   (single-shot)       │
            │        │                              │                                      │
            │        └── {"done":true,"result":...} ┘   {"result":...} / {"error":...}      │
            └───────────────────────────────────────────────────────────────────────────────┘
```

## What it does

| Blueprint requirement | Where |
| --- | --- |
| NDJSON duplex protocol, exactly | `src/protocol.ts` |
| Ready handshake, code launch, inner tool call, result/paused/error reply, done | `src/execute.ts` |
| 2–4 warm idle workers, dispatch to a warm one, restart a dead one | `src/pool.ts` |
| Per-execution deadline that kills *and replaces* the worker | `src/pool.ts` + `src/execute.ts` |
| Confinement detection (`os_bwrap_unshare_net` else subprocess) | `src/confinement.ts` |
| Round-trip proof, paused proof, timeout proof, latency numbers | `tests/` |

## Usage

```ts
import HyperPipeSandbox from '@deepseek-ai/dsh-hyperpipe-sandbox'

await ctx.plugin(HyperPipeSandbox, { poolSize: 2, timeoutMs: 60_000 })
await ctx.hyperpipeSandbox.prewarm()

const result = await ctx.hyperpipeSandbox.execute({
  code: 'hits = await tools.search(query="retry budget")\nreturn hits[0]["uri"]\n',
  invoke: async (call, seq) => ({ status: 'result', value: await mcp.call(call.name, call.args) }),
})

switch (result.status) {
  case 'completed': return result.result
  case 'paused': return approvalGate(result.pausedAt)   // { seq, tool, arguments }
  case 'timeout': return escalateWatchdog(result.error)
  case 'failed': return { error: result.error }
}
```

`invoke` answers each inner call with `{ status: 'result', value }`,
`{ status: 'paused', arguments }` (for approval-gated tools) or
`{ status: 'error', message }` (surfaced as the script's exception).

### Configuration

| key | default | meaning |
| --- | --- | --- |
| `pythonPath` | `python3` | interpreter used inside the confinement prefix |
| `workerPath` | vendored `hyperpipe_worker.py` | worker program (pinned to the sidecar) |
| `poolSize` | `2` | warm idle workers, validated 2–4 |
| `timeoutMs` | `60000` | per-execution deadline; a kill replaces the worker |
| `cwd` | sidecar directory | worker working directory |
| `confinement` | `auto` | `auto` \| `bwrap` \| `subprocess` |
| `readyTimeoutMs` | `15000` | deadline for one `{"ready": true}` handshake |

`status()` reports the detected `mode`, the resolved `bwrapPath`,
`pythonPath`/`workerPath`, `poolSize`, and the pool's counters:
`dispatches`, `warmDispatches`, `coldDispatches`, `lastDispatchMs`,
`maxWarmDispatchMs`, `dispatchSamplesMs`, `timeouts`, `restarts`, `idle`,
`warm`.

## Wire contract (blueprint §3.1)

Worker → host, one JSON object per line on `stdout`:

```json
{"ready": true}
{"kind": "tool", "name": "pc_search_files", "args": {"pattern": "eval("}}
{"done": true, "result": 42}
{"done": true, "error": "ImportError: imports forbidden"}
```

Host → worker, one JSON object per line on `stdin`:

```json
{"code": "return await tools.echo(text='hi')\n"}
{"result": "HI"}
{"error": "MCP gate refused tools.explode"}
{"paused": {"seq": 0, "tool": "pc_edit_hashline", "arguments": {"path": "a.ts"}}}
```

**A pause is not its own frame.** The worker raises
`RuntimeError(json.dumps({"__paused__": payload}))`, which surfaces as
`{"done": true, "error": "{\"__paused__\": ...}"}`; the host detects the
`"__paused__"` marker and re-hydrates `{ seq, tool, arguments }`. Sequence
numbers start at 0 per execution, matching the sidecar's `ReplayCursor`.

## Latency

A warm dispatch is a queue pop and nothing else — measured on this host over
real `bwrap`+CPython workers:

```
warm dispatch median = 0.004 ms, worst = 0.005 ms (6 dispatches)
```

against ~25–46 ms for a cold, confined fork. The gap is the whole point of the
pool: the script's first line never waits for a sandbox to boot. The assertion
in `tests/sandbox.spec.ts` holds the blueprint's `< 2.0 ms` bar with ~400×
headroom.

## Failure semantics

| situation | result | worker |
| --- | --- | --- |
| script returns | `completed` | terminated, pool refilled |
| script raises | `failed` | terminated, pool refilled |
| approval-gated tool | `paused` | terminated, pool refilled |
| deadline exceeded | `timeout` | **killed**, pool refilled |
| worker dies mid-execution | `failed` | terminated, pool refilled |
| worker died while idle | — | skipped on next acquire (`restarts++`), pool refilled |
| worker never handshakes | `prewarm` reports via `onError`; `execute` throws | killed |

Workers are single-shot by design (the vendored program runs one body and
exits, exactly like `OSSandboxedExecutor.execute_durable`), so there is no
warm-process reuse hazard and no state leaks between scripts.

## Confinement

**Layer 1** lives in the worker: `python3 -I -u`, a stripped environment
(only `PATH`, `PYTHONNOUSERSITE=1`, `PYTHONDONTWRITEBYTECODE=1`), `ast`
rejection of `Import`/`ImportFrom` and of `__dunder__` names, and a
builtins allowlist.

**Layer 2** is the host prefix, used whenever `bwrap` is executable:

```
bwrap --unshare-net --ro-bind / / --dev /dev --proc /proc --tmpfs /tmp --die-with-parent \
      python3 -I -u hyperpipe_worker.py
```

`detectConfinementMode()` resolves this to `os_bwrap_unshare_net` on Linux
with `bwrap` on `PATH`, and to `subprocess_isolated` everywhere else.
`tests/sandbox.spec.ts` proves the network namespace is real: inside the
prefix, `/proc/net/dev` lists only `lo`.

## Tests

```bash
node ./node_modules/vitest/vitest.mjs run packages/hyperpipe/sandbox/tests
node ./node_modules/typescript/bin/tsc -p packages/hyperpipe/sandbox/tsconfig.typecheck.json
```

44 cases, all spawning the **real** worker through **real** `bwrap`:

- `tests/protocol.spec.ts` — frame codec, pause detection, confinement
  detection, argv, env stripping, sidecar resolution. No processes.
- `tests/pool.spec.ts` — pool mechanics over fake transports: width,
  warm dispatch, single-shot retirement, dead-idle replacement, handshake
  failures and deadline, shutdown, concurrent acquires.
- `tests/sandbox.spec.ts` — the real thing: ready handshake, multi-call
  round-trip, paused reply, host tool error, timeout kill + replacement,
  dead-worker discard, warm-dispatch latency, and the `/proc/net/dev` probe.

`tsconfig.typecheck.json` checks `src`, `tests` and `tsdown.config.ts` against
the dependencies' built declarations with `noEmit`; the package itself is
built by the repository's `tsc -p tsconfig.json` + `tsdown` pipeline.

### Environment note

This host runs Node 20.19 while the repository requires Node ≥ 22.9. The
subprocess provider's Linux *managed-range* runner imports
`getSystemErrorMessage` from `node:util` and cannot load on Node 20, so
`tests/support.ts` puts the provider on its own plain-spawn fallback branch
(`runtime.internals.platform`) when Node is older than 22. Workers, `bwrap`
and the NDJSON traffic are unchanged; only the provider's systemd-scope wrapper
is skipped. On a Node ≥ 24 runtime the accommodation is inert.

## Boundary

This package consumes the sidecar read-only. Its worker program is the bytes of
`hyperpipe_mcp3/sandbox_os.py::_WORKER_CODE`, and
`services/hyperpipe-mcp3/scripts/verify_vendored.py` enforces that the vendored
tree still matches upstream. To re-vendor, follow that service's README.
