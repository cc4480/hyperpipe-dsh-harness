# hyperpipe-mcp3 (sidecar service)

English | [中文](README.zh.md)

The Python half of HyperPipe-MCP3 v0.3, packaged as a service boundary for the DeepSeek Harness monorepo. It is the upstream `hyperpipe-mcp3-v0.3.zip` sidecar, **vendored verbatim** — this directory owns packaging, the vendored-file manifest and the worker entry point, and owns *no* sidecar logic.

The TypeScript host that drives this worker lives at `packages/hyperpipe/sandbox` (`@deepseek-ai/dsh-hyperpipe-sandbox`). They are two peers of one wire protocol: see "Wire contract" below.

## Layout

```
services/hyperpipe-mcp3/
├── hyperpipe_mcp3/            vendored upstream package, byte-for-byte
│   ├── sandbox_os.py          Worker pool, two-layer confinement, _WORKER_CODE
│   ├── bridge.py              MCP 2026-07-28 gate (ttlMs, MRTR, handles)
│   ├── replay.py              Durable abort-and-replay cursor + rollback
│   ├── hashline.py            LINE#HASH editing
│   ├── speculator.py          sPTC + CPU-aware PASTE
│   ├── context_mgr.py         frozen prompt + epoch masking
│   ├── router.py              three-tier adaptive router
│   ├── dag_executor.py        deterministic AST DAG parallelizer
│   ├── llm_client.py          OpenAI SSE streaming client
│   └── harness.py             end-to-end composition
├── hyperpipe_worker.py        the NDJSON worker program (from _WORKER_CODE)
├── pyproject.toml             package boundary: name, version 0.3.0, zero deps
├── VERSION                    the pinned version (must equal pyproject)
├── upstream-manifest.json     upstream origin + per-file sha256 + worker sha256
├── scripts/
│   ├── verify_vendored.py     enforces the three boundary invariants
│   └── install.sh             --check | --venv DIR | --print-paths
└── tests/
    └── smoke_worker.py        real-worker proof of the §3.1 contract
```

## Wire contract (blueprint §3.1)

NDJSON on `stdin` / `stdout`, one JSON object per line.

| Direction | Frame |
| --- | --- |
| Worker → Host | `{"ready": true}` — startup handshake |
| Host → Worker | `{"code": "<async python body>"}` — code launch |
| Worker → Host | `{"kind": "tool", "name": "pc_search_files", "args": {"pattern": "eval("}}` |
| Host → Worker | `{"result": ...}` **or** `{"paused": {"seq": 2, "tool": "...", "arguments": {...}}}` **or** `{"error": "..."}` |
| Worker → Host | `{"done": true, "result": ...}` **or** `{"done": true, "error": "..."}` |

A pause is *not* a separate frame on the return path: the worker raises `RuntimeError(json.dumps({"__paused__": <payload>}))` and reports it as `{"done": true, "error": "{\"__paused__\": {...}}"}`. Hosts must detect the `__paused__` marker in the error text (the Python harness does: `sandbox_os.py`), not treat it as a failure.

The code body is executed as an `async def __codemode_main__(tools, asyncio)` coroutine under Layer 1 confinement: `SAFE_BUILTINS` only, `Import` / `ImportFrom` banned by AST, `__dunder__` attributes banned. Every `tools.*` attribute access becomes one NDJSON tool frame.

## Confinement

`detect_confinement_mode()` returns `os_bwrap_unshare_net` when running on Linux with `bwrap` on `PATH`, else `subprocess_isolated`. The Layer-2 argv is:

```
bwrap --unshare-net --ro-bind / / --dev /dev --proc /proc --tmpfs /tmp --die-with-parent \
      python3 -I -u hyperpipe_worker.py
```

and the plain `python3 -I -u hyperpipe_worker.py` otherwise. The child environment is stripped to `PATH`, `PYTHONNOUSERSITE=1`, `PYTHONDONTWRITEBYTECODE=1`.

## Install and run

```bash
# boundary check + real-worker contract proof (no network, ~1s)
services/hyperpipe-mcp3/scripts/install.sh --check

# optional isolated install (only needed to import from elsewhere)
services/hyperpipe-mcp3/scripts/install.sh --venv .venv-hyperpipe

# what packages/hyperpipe/sandbox should be configured with
services/hyperpipe-mcp3/scripts/install.sh --print-paths
```

`--print-paths` emits `HYPERPIPE_PYTHON`, `HYPERPIPE_WORKER` and `HYPERPIPE_SIDECAR_ROOT`. The TS host auto-discovers the same files by walking up from its own module to the repo root, so configuration is only needed when the service is relocated.

## Boundary invariants

`scripts/verify_vendored.py` fails (exit 1) on any of:

1. **No logic drift** — every `hyperpipe_mcp3/*.py` sha256 matches `upstream-manifest.json`.
2. **No new file** — a `*.py` added under `hyperpipe_mcp3/` that is not in the manifest is a violation; extension belongs in a sibling module, not in the vendored tree.
3. **One worker program** — `hyperpipe_worker.py` is byte-identical to `sandbox_os._WORKER_CODE` (leading newline stripped). The Python harness spawns the constant via `python -c`; the TS host spawns the file. If they diverge, the two hosts silently speak different protocols.

## Re-vendoring

Never edit `hyperpipe_mcp3/`. To take a new upstream drop:

```bash
cp -r <upstream>/hyperpipe_mcp3/*.py services/hyperpipe-mcp3/hyperpipe_mcp3/
python3 - <<'PY'   # regenerate the manifest + worker + VERSION
import ast, hashlib, json, pathlib
...                # see git history of this file for the extraction snippet
PY
services/hyperpipe-mcp3/scripts/verify_vendored.py
```

Then bump `VERSION`, `pyproject.toml`, and `upstream-manifest.json` together, and re-run `packages/hyperpipe/sandbox` tests — the worker sha256 is asserted there too.
