# HyperPipe-MCP3 architecture map

**Scope:** the HyperPipe-MCP3 v0.3 design as it exists in this machine: the Python reference package, the three TypeScript packages under `packages/hyperpipe/`, and the vendored worker sidecar. It also records what is actually loaded into the Studio app today and what each remaining piece would need.

**Inspected:** 2026-12-07 into 2026-12-08, from the sources named below. Every factual statement cites a file and line. Where the sources disagree or a runtime fact is not observable, the entry is marked **UNRESOLVED** with the competing readings and their lines. Nothing here is inferred from a generic pattern.

Path abbreviations used in citations:

| Abbrev. | Absolute path |
|---|---|
| `PY` | `/home/celos/hyperpipe-dsh/hyperpipe-mcp3-v0.3` |
| `DS` | `/home/celos/hyperpipe-dsh/deepseek-harness` |
| `SVC` | `DS/services/hyperpipe-mcp3` |
| `PRF` | `/home/celos/.dsh/profiles/studio` |
| `APP` | `/home/celos/super-anything` |

---

## 1. The three placements a component can have

The word "HyperPipe" covers pieces that live in three different places. Keeping them apart is the point of this map.

| Placement | Definition | Examples |
|---|---|---|
| **Native harness plugin** | A Cordis plugin row in the profile (or in-process code) running inside the `dsh` host process. | `tool-binaries` (`DS/packages/hyperpipe/tool-binaries/src/index.ts:25` injects `tools`, `subprocess`, `workingDirectory`); `sandbox` host (`DS/packages/hyperpipe/sandbox/src/index.ts:237` injects `subprocess`); `codemode` (`DS/packages/hyperpipe/codemode/src/index.ts:36` injects `tools`). |
| **Managed MCP server** | A separate MCP server process launched by `dsh-mcp-manager` over a transport (stdio or streamable HTTP) and surfaced as `mcp__<server>__<tool>`. | The existing Super-Anything gateway row `mcp-server-codemode` (`PRF/cordis.patch.yml:6-15`), tools named `mcp__codemode__*` (`DS/packages/bundle/sdk-app/README.md:55`; observed in a session log, §6.5). |
| **Worker sidecar** | A confined Python process spawned by the sandbox host through `ctx.subprocess`, speaking NDJSON on stdin/stdout. It is not an MCP server and has no port. | `hyperpipe_worker.py` (`SVC/hyperpipe_worker.py:1-59`), spawned at `DS/packages/hyperpipe/sandbox/src/index.ts:329-338`. |

The Studio UI states the same split in its own words: native layers are "DSH plugin rows in the studio profile (or in-process code)" while the "MCP3 worker" is "a separate confined Python process that the sandbox plugin talks to over an NDJSON protocol" (`APP/ui/src/components/harness/HyperPipePanel.tsx:178-185`).

---

## 2. Source inventory

| Source | What it is | Reference |
|---|---|---|
| `PY/hyperpipe_mcp3/` | The Python v0.3 harness: 10 modules plus `__init__.py`. | `PY/hyperpipe_mcp3/__init__.py:1` |
| `SVC/` | The sidecar service boundary: a byte-for-byte vendored copy of the package above, the extracted worker program, provenance, verification scripts and a smoke test. | `SVC/README.md:1-10` |
| `DS/packages/hyperpipe/codemode/` | TypeScript MCP 2026-07-28 bridge exposing `mcp_search` and `mcp_execute`. | `DS/packages/hyperpipe/codemode/README.md:1-5` |
| `DS/packages/hyperpipe/sandbox/` | TypeScript host half of the confined NDJSON worker. | `DS/packages/hyperpipe/sandbox/README.md:1-12` |
| `DS/packages/hyperpipe/tool-binaries/` | Native `bin_<name>` tools over a curated binary manifest. | `DS/packages/hyperpipe/tool-binaries/README.md:1-3` |
| `PRF/` | The live Studio profile: composition root, bundle list and patch rows. | `PRF/cordis.yml:1-4`, `PRF/package.json:1-13`, `PRF/cordis.patch.yml:1-52` |

The vendored tree and the reference tree have identical `.py` bytes: `diff -rq PY/hyperpipe_mcp3 SVC/hyperpipe_mcp3` reports differences only under `__pycache__/`. `SVC/provenance.json:5-9` records the upstream as `hyperpipe-mcp3-v0.3.zip` from `PY/hyperpipe_mcp3`.

---

## 3. Python reference component map (`PY/hyperpipe_mcp3/`)

The package docstring names the carried techniques: "Hashline, frozen KV prefix, epoch masking, warm OS sandbox, and live MCP 2026-07-28" (`PY/hyperpipe_mcp3/__init__.py:1`).

| Module | Purpose (real identifiers) | Wire / protocol | Placement |
|---|---|---|---|
| `bridge.py` | `MCP2026BridgeGate` (`:27`): fail-closed MCP gate with dynamic `tools/list` sync honoring `ttlMs` (`:49-78`), SEP-2243 headers (`:134-139`), MRTR `input_required` pauses (`:141-150`), and a 40,000-char cap moving payloads behind `hdl_` handles (`:13`, `:156-169`). `ToolSpec` (`:17-24`) carries `pure_readonly`, `requires_approval`, `cpu_heavy`, `ttl_ms`, `example`. | MCP JSON-RPC over an injected transport; `invoke` (`:121`) builds `MCP-Protocol-Version: 2026-07-28`, `Mcp-Method: tools/call`, `Mcp-Name`, `X-Audit-Tag` (`:134-139`). | Python reference of the MCP gate. In the app this role belongs to the native `codemode` package (§4.1). |
| `context_mgr.py` | `FROZEN_SYSTEM_PROMPT` (`:10-16`), `sanitize_tool_description` (`:26-33`), `quarantine_tool_output` (`:36-40`), `EpochContextManager` (`:43-111`) with epoch-boundary masking (`:87-105`) and a byte-identical system prefix assertion (`:107-111`). | None: in-process message list. | Python reference only; no counterpart in the three TS packages. |
| `dag_executor.py` | `SAFE_BUILTINS` (`:12-34`), `ToolsProxy` (`:37-52`), `SandboxedCodeModeExecutor` (`:55-130`): deterministic AST pre-firing of independent read-only calls up to the first write barrier (`:67-104`), import/dunder AST bans (`:119-125`), `exec` under restricted builtins (`:127-130`). | In-process `exec`; every `tools.*` call still goes through the bridge (`:46-50`, `:61`). | Python reference only. |
| `harness.py` | `HarnessRunResult` (`:17-29`), `HyperPipeHarness` (`:32-179`): composes LLM client, bridge, policy, speculator, replay manager, sandbox and context manager (`:43-59`); `run_task` (`:86-157`), `approve_and_resume` (`:159-176`), `rollback_execution` (`:178-179`). | Composes all three wires: OpenAI SSE, MCP HTTP, worker NDJSON. | Python reference end-to-end runtime. |
| `hashline.py` | `HASH_ALPHABET = "ZPMQVRWSNKTXJBYH"` (`:13`), `line_hash` (`:16-24`), `format_hashline` (`:27-35`), `search_hashline` (`:38-47`), `quick_static_diagnostics` (`:50-58`), `HashlineEditor` (`:61-161`) with stale-anchor rejection, no-op loop guard, atomic temp-file-then-rename and a `revert_fn` closure (`:134-161`). | Filesystem (atomic replace). | Python reference; the TS port already exists as `@deepseek-ai/dsh-tool-fs-hashline` (`DS/packages/fs/tool-fs-hashline/README.md:12-14`). |
| `llm_client.py` | `lint_codemode_script` (`:13-36`), `extract_code_block` (`:39-46`), `OpenAISSEClient` (`:49-113`), `MCP2026HttpTransport` (`:116-151`). | OpenAI-compatible SSE over HTTP `POST {base_url}/chat/completions` (`:78-89`); MCP JSON-RPC over HTTP POST with SEP-2243 headers (`:124-151`). | Python reference of both client wires. |
| `replay.py` | `ReplayPausedError` (`:10-18`), `ReplayRecord` (`:21-28`), `ExecutionState` (`:31-39`), `DurableReplayManager` (`:42-94`), `ReplayCursor` (`:97-132`). Pauses on an unapproved tool, replays logged results on resume, rolls back compensating handlers in reverse (`:86-94`). Storage is an in-memory dict (`:52-58`): "durable" means exact-once across pause/resume inside the process, not on-disk persistence. | None: in-process records. | Python reference only. |
| `router.py` | `HardwareProfile` (`:8`), `ExecutionPolicy` (`:12-50`), `route_request_mode` (`:53-68`) with the 16-tool crossover (`:59-63`). | None. | Python reference; the TS router lives in `codemode` (§4.1). |
| `sandbox_os.py` | `_WORKER_CODE` (`:17-77`), `detect_confinement_mode` (`:80-83`), `WarmWorkerPool` (`:86-143`), `OSSandboxedExecutor` (`:146-243`): bwrap argv (`:162-174`), durable replay RPC pump (`:196-236`), kill-on-exit (`:238-243`). | NDJSON over stdin/stdout to a Python worker; bwrap netns or plain subprocess. | Python reference of the sandbox; its worker program is extracted to the sidecar (§5.1). |
| `speculator.py` | `SpeculativeDeliveryEngine` (`:26-171`): sPTC on completed stream lines (`:91-121`), PASTE pre-reads (`:147-163`), write barrier and cache invalidation (`:138-142`, `:165-171`), CPU-heavy gating (`:75-80`). | In-process; prefetches call the bridge. | Python reference only. |
| `__init__.py` | Re-exports the public surface (`:3-17`) and `__all__` (`:19-49`). | — | — |

The Python package is a complete agent runtime by itself: `PY/run_agent.py:30-63` wires `OpenAISSEClient`, `MCP2026HttpTransport`, `MCP2026BridgeGate`, `ExecutionPolicy` and `HyperPipeHarness`, prewarms the pool and loops on MRTR approval. Its defaults are an OpenAI-compatible LLM at `http://127.0.0.1:8080/v1` and an MCP endpoint at `http://127.0.0.1:8090/mcp` (`PY/run_agent.py:69-73`).

---

## 4. TypeScript component map (`DS/packages/hyperpipe/`)

### 4.1 `codemode` — MCP 2026-07-28 bridge

Purpose: the model sees exactly two tools, `mcp_search` and `mcp_execute`, regardless of the far side's catalog (`DS/packages/hyperpipe/codemode/README.md:1-5`; `SEARCH_TOOL_NAME`/`EXECUTE_TOOL_NAME` at `src/index.ts:39-42`).

| Concern | Implementation |
|---|---|
| Plugin identity | `name = 'hyperpipe-codemode'`, `inject = ['tools']` (`src/index.ts:33-36`), `apply` registers both tools (`:316-320`). |
| Config | `endpoint`, `scope`, `ttlMs`, `returnCap`, `headers`, `requestTimeoutMs`, `maxPages` (`src/index.ts:54-80`), validated by `resolveConfig` (`:114-139`). |
| MCP headers | `MCP_PROTOCOL_VERSION = '2026-07-28'` (`src/protocol.ts:11`); `mcpHeaders` sets `MCP-Protocol-Version`, `Mcp-Method`, optional `Mcp-Name` and `X-Audit-Tag` (`:145-155`). |
| Catalog sync | `CatalogSync` (`src/catalog.ts:138-295`) honors `ttlMs`/`cacheScope` (`:200-239`), fails closed with `CatalogStaleError` (`:26-38`, `:189-193`). |
| MRTR pauses | `MrtrCoordinator` (`src/mrtr.ts:57-131`): `input_required` becomes a `PausedState` with `seq` and `resumeId` (`:78-93`); resume is exact-once (`:115-121`). |
| Return cap | `RETURN_CAP = 40_000` and `hdl_<10 hex>` handles (`src/handles.ts:11-17`, `:165-180`). |
| Injection sanitizer | `sanitizeText` / `sanitizeTool` (`src/sanitize.ts:144-183`) over control sequences, chat templates, instruction tags and instruction phrases (`:38-79`). |
| Router | `TOOL_COUNT_THRESHOLD = 16`, `route` (`src/router.ts:12`, `:54-74`). |
| HTTP transport | `createFetchTransport` (`src/http.ts:27-48`); requests are POST-only (`src/types.ts:52-67`). |

Wire: JSON-RPC over HTTP POST to the configured Streamable HTTP MCP endpoint; no stdio, no worker, no bwrap.

### 4.2 `sandbox` — host half of the worker

Purpose: registers `ctx.hyperpipeSandbox`, a pre-warmed pool of confined Python workers (`DS/packages/hyperpipe/sandbox/src/index.ts:1-14`, `:236-341`).

| Concern | Implementation |
|---|---|
| Config | `pythonPath`, `workerPath`, `poolSize` (2–4), `timeoutMs`, `cwd`, `confinement` (`auto`/`bwrap`/`subprocess`), `readyTimeoutMs` (`src/index.ts:79-105`); `resolveConfig` resolves the sidecar and fails loud (`:143-178`). |
| Service | `HyperPipeSandbox` (`:236-339`); `execute` (`:296-299`), `run` (`:308-310`), `status` (`:313-322`), `prewarm` (`:287-289`), `shutdown` (`:325-327`). |
| Pool | `WarmWorkerPool` (`src/pool.ts:194-367`): warm queue pop (`:273-294`), single-shot release (`:302-306`), ready handshake with deadline (`:344-366`). |
| Execution pump | `runSandboxed` (`src/execute.ts:150-223`); `DEFAULT_TIMEOUT_MS = 60_000` (`:17`); deadline kills and replaces the worker (`:174-185`). |
| Protocol | `src/protocol.ts:1-159`: frame validation, pause marker `"__paused__"`, `pausedFromErrorText` mirroring `sandbox_os.py`. |
| Confinement | `detectConfinementMode`, `confinementPrefix`, `buildWorkerArgv`, `strippedWorkerEnv`, `resolveSidecarRoot` (`src/confinement.ts:58-160`). |

Wire: NDJSON on the worker's stdin/stdout; the worker itself is the sidecar.

### 4.3 `tool-binaries` — native binary tools

Purpose: each entry of a curated manifest becomes one model-facing tool `bin_<name>` that spawns the executable with an argument array through `ctx.subprocess`; never a shell (`DS/packages/hyperpipe/tool-binaries/src/index.ts:1-8`).

| Concern | Implementation |
|---|---|
| Plugin identity | `name = 'tool-binaries'`, `inject = ['tools', 'subprocess', 'workingDirectory']` (`:22-25`), `apply` registers one tool per entry (`:199-202`). |
| Config | `binaries` (`name`, absolute `path`, `description`, optional `network`), `allowedTargets`, `defaultTimeoutMs`, `maxTimeoutMs`, `maxOutputBytes` (`:40-65`); `resolveConfig` fails on duplicates, relative paths or missing executables (`:102-123`). |
| Tool name | `toolNameFor` = `'bin_' + name` with non-identifier characters replaced (`:91-93`). |
| Execution | `registerBinaryTool` (`:133-192`): optional scope gate (`:162-167`), `ctx.subprocess.spawn({ argv: [entry.path, ...argv], ... })` (`:171-181`), result `{ binary, exitCode, stdout, stderr, timedOut }` (`:183-189`). |
| Scope gate | `targetsOf`, `isLocalHost`, `hostAllowed`, `deniedTargets` (`src/scope.ts:22-82`). |

Wire: argv-only child process via the subprocess service. No MCP server, no sandbox worker.

---

## 5. Wire contracts

### 5.1 Sandbox NDJSON over stdio

One JSON object per line, worker to host on stdout and host to worker on stdin (`DS/packages/hyperpipe/sandbox/src/protocol.ts:1-17`; `SVC/README.md:38-54`).

| Direction | Frame |
|---|---|
| Worker → Host | `{"ready": true}` startup handshake |
| Host → Worker | `{"code": "<async python body>"}` |
| Worker → Host | `{"kind": "tool", "name": ..., "args": {...}}` |
| Host → Worker | `{"result": ...}` or `{"paused": {...}}` or `{"error": "..."}` |
| Worker → Host | `{"done": true, "result": ...}` or `{"done": true, "error": "..."}` |

A pause is not a separate frame: the worker raises `RuntimeError(json.dumps({"__paused__": payload}))`, which reaches the host as `done.error`; the host detects the `"__paused__"` marker (`DS/packages/hyperpipe/sandbox/src/protocol.ts:74`, `:149-159`; `SVC/README.md:50-54`; host pump at `src/execute.ts:104-114`).

The worker wraps the body as `async def __codemode_main__(tools, asyncio)` and runs it under `SAFE_BUILTINS` with AST bans on `Import`/`ImportFrom` and `__dunder__` attributes (`SVC/hyperpipe_worker.py:32-53`; the same rules in `PY/hyperpipe_mcp3/sandbox_os.py:58-68` and `dag_executor.py:119-130`). Each `tools.*` access becomes one NDJSON tool frame (`SVC/hyperpipe_worker.py:26-30`). Sequence numbers are zero-based per execution and match `ReplayCursor` (`DS/packages/hyperpipe/sandbox/README.md:100-104`; `PY/hyperpipe_mcp3/replay.py:97-107`).

Workers are single-shot: the program runs one body and exits, so the pool always terminates and refills after a dispatch (`DS/packages/hyperpipe/sandbox/src/pool.ts:1-12`, `:302-306`).

### 5.2 Confinement: bwrap argv and environment

Layer 2 argv, identical on both sides (`DS/packages/hyperpipe/sandbox/src/confinement.ts:72-83`; `PY/hyperpipe_mcp3/sandbox_os.py:162-174`):

```
bwrap --unshare-net --ro-bind / / --dev /dev --proc /proc --tmpfs /tmp --die-with-parent \
      <python> -I -u <worker>
```

The plain fallback is `<python> -I -u <worker>` (`confinement.ts:73`; `sandbox_os.py:174`).

The child environment is exactly `PATH`, `PYTHONNOUSERSITE=1`, `PYTHONDONTWRITEBYTECODE=1` (`confinement.ts:28`, `:125-135`; `sandbox_os.py:93-97`; `SVC/README.md:71-73`). Every other ambient variable is written as an `undefined` tombstone so the subprocess seam removes it, notably `PYTHONPATH` (`confinement.ts:113-124`).

Mode detection is presence-based, not capability-based: `detectConfinementMode` returns `os_bwrap_unshare_net` when the platform is Linux and a `bwrap` executable is on `PATH`, else `subprocess_isolated` (`confinement.ts:58-64`; `sandbox_os.py:80-83`). On this host `/usr/bin/bwrap` exists (bubblewrap 0.9.0), so `detect_confinement_mode()` returns `os_bwrap_unshare_net` even though the bwrap invocation fails here (see §6.3 and the evidence log).

### 5.3 MCP 2026-07-28 over HTTP

Both the TS bridge and the Python reference speak JSON-RPC over HTTP POST with the protocol revision `2026-07-28`:

| Element | TS (`codemode`) | Python (`llm_client.py` / `bridge.py`) |
|---|---|---|
| Protocol header | `MCP-Protocol-Version` (`src/protocol.ts:11`, `:145-155`) | same (`llm_client.py:147`; `bridge.py:134-139`) |
| Method header | `Mcp-Method` | `Mcp-Method` |
| Tool-name header | `Mcp-Name` for `tools/call` only | `Mcp-Name` |
| Audit tag | `X-Audit-Tag: codemode.<stage>` | `X-Audit-Tag` passed by the stage |
| Transport | `createFetchTransport` (`src/http.ts:27-48`), POST-only (`src/types.ts:52-57`) | `MCP2026HttpTransport` (`llm_client.py:116-151`) |
| Catalog | `CatalogSync` with `ttlMs`/`cacheScope`, fail closed (`src/catalog.ts:138-295`) | `sync_from_server` with `ttlMs` (`bridge.py:49-78`) |
| Pause | `input_required` → `PausedState` (`src/mrtr.ts:57-131`) | `input_required` → `{"resultType": "input_required", ...}` (`bridge.py:141-150`) |
| Return cap | `applyReturnCap` at 40,000 chars (`src/handles.ts:165-180`) | `_cap_or_handle` at `MAX_RETURN_CHARS = 40_000` (`bridge.py:13`, `:156-169`) |

### 5.4 OpenAI-compatible SSE (Python reference only)

`OpenAISSEClient` POSTs to `{base_url}/chat/completions` with `stream: true` and parses `data:` lines until `[DONE]` (`PY/hyperpipe_mcp3/llm_client.py:57-113`). The TS packages do not own a model client; LLM access in the app is `dsh`'s own layer.

### 5.5 The existing Super-Anything gateway (stdio MCP)

The row `mcp-server-codemode` (`PRF/cordis.patch.yml:6-15`) registers through `@deepseek-ai/dsh-mcp-manager/server` with `transport: stdio`, `command: /home/celos/.local/node22/bin/node`, `args: [.../.mcp-cli-bridge/codemode/server.js]`, `cwd: .../codemode`, `startupTimeoutMs: 60000`. The server is a stdio MCP server (`APP/.mcp-cli-bridge/codemode/server.js:1-8`) that exposes the five gateway meta-tools `search`, `describe`, `execute`, `refresh`, `status` (`APP/docs/codemode-architecture.md:207-220`). This is a different code-mode path from the HyperPipe `codemode` package (§4.1) and must not be removed.

---

## 6. What is loaded in this app now

### 6.1 Profile composition

The Studio server launches the `dsh` SDK runtime under the profile named by `STUDIO_DSH_PROFILE`, default `studio` (`APP/ui/src/lib/harness.ts:31-41`, `:82-84`). The profile is composed from bundles, then patches:

- `PRF/cordis.yml:1-4`: an empty entry list; "The tree is composed as patches".
- `PRF/package.json:5-11`: bundles `@deepseek-ai/dsh-base` and `@deepseek-ai/dsh-sdk-app`.
- `PRF/cordis.patch.yml:1-4`: the patch layer applied after every bundle.

The relevant bundle rows are: `mcp-manager` mounted by `sdk-app` (`DS/packages/bundle/sdk-app/cordis.patch.yml:122-129`), and in `dsh-base` the subprocess provider (`DS/packages/bundle/base/cordis.patch.yml:239-240`), the sandbox provider (`:250-251`), the Node PTC runtime (`:423-424`) and the two tool registries (`:540-545`).

### 6.2 `tool-binaries` — loaded in the profile

| Fact | Evidence |
|---|---|
| Row `hyperpipe-tool-binaries` declares `@deepseek-ai/dsh-tool-binaries`. | `PRF/cordis.patch.yml:18-19` |
| Four binaries with absolute paths: `jq`, `file`, `zstd`, `xxd`. | `PRF/cordis.patch.yml:21-25` |
| Budgets: `defaultTimeoutMs: 120000`, `maxTimeoutMs: 600000`, `maxOutputBytes: 65536`. | `PRF/cordis.patch.yml:26-28` |
| Package is resolvable from the profile. | `PRF/node_modules/@deepseek-ai/dsh-tool-binaries` is a symlink to `DS/packages/hyperpipe/tool-binaries` (observed; `nodeLinker: hoisted` in `PRF/pnpm-workspace.yaml`). |
| The four executables exist. | `/usr/bin/jq`, `/usr/bin/file`, `/usr/bin/zstd`, `/usr/bin/xxd` are executable (checked in this session). |
| Model-facing names would be `bin_jq`, `bin_file`, `bin_zstd`, `bin_xxd`. | `toolNameFor` (`DS/packages/hyperpipe/tool-binaries/src/index.ts:91-93`) |
| Each runs argv-only through `ctx.subprocess`, no shell, with output caps. | `DS/packages/hyperpipe/tool-binaries/src/index.ts:156-190` |

This is a native in-process plugin: it needs no MCP server, no worker and no sandbox. Its model-visible exposure in a live session was not observable here: every recorded Studio session predates the row (§9), so the profile row, the link and the executables are the observed facts and the session transcript is the missing proof (U4).

### 6.3 `sandbox` — row present, pinned to the subprocess rung

| Fact | Evidence |
|---|---|
| Row `hyperpipe-sandbox` declares `@deepseek-ai/dsh-hyperpipe-sandbox`. | `PRF/cordis.patch.yml:34-35` |
| `workerPath` points at the sidecar worker; `poolSize: 2`; `timeoutMs: 60000`; `readyTimeoutMs: 15000`. | `PRF/cordis.patch.yml:37-40` |
| `confinement: subprocess` (not `auto`). | `PRF/cordis.patch.yml:41` |
| The profile comment explains why: bwrap is installed but "unusable - `bwrap --unshare-net` fails with loopback: Failed RTM_NEWADDR: Operation not permitted". | `PRF/cordis.patch.yml:29-33` |
| The same failure was reproduced in this session: `bwrap --unshare-net --ro-bind / / --dev /dev --proc /proc --tmpfs /tmp --die-with-parent true` exits 1 with `bwrap: loopback: Failed RTM_NEWADDR: Operation not permitted`. | Evidence log §9 |
| Package is resolvable from the profile. | `PRF/node_modules/@deepseek-ai/dsh-hyperpipe-sandbox` is a symlink to `DS/packages/hyperpipe/sandbox` (observed). |
| The service registers `ctx.hyperpipeSandbox` when mounted. | `DS/packages/hyperpipe/sandbox/src/index.ts:236-261` |

Two caveats:

1. **No consumer in the app.** A search for `hyperpipeSandbox` across `DS` finds it only in the sandbox package itself and its tests (e.g. `src/index.ts:251`, `tests/support.ts:47`). The plugin registers the service, but no model-facing tool in the profile calls `execute({ code, invoke })` (`src/index.ts:296-310`).
2. **Confinement is the isolation level, not bwrap.** With `confinement: subprocess`, workers run as plain `python3 -I -u hyperpipe_worker.py` with the stripped environment (`DS/packages/hyperpipe/sandbox/src/confinement.ts:73`, `:102-111`). Layer 1 (builtins allowlist, AST bans) still applies inside the worker (`SVC/hyperpipe_worker.py:32-53`).

### 6.4 `codemode` (TS) — not loaded

| Fact | Evidence |
|---|---|
| No `hyperpipe-codemode` row exists in the profile patch. | `PRF/cordis.patch.yml:1-52` (rows are only `mcp-server-codemode`, `hyperpipe-tool-binaries`, `hyperpipe-sandbox`, `permission`, `approval`) |
| No symlink exists for it. | `PRF/node_modules/@deepseek-ai/` contains only `dsh-hyperpipe-sandbox` and `dsh-tool-binaries` (observed). |
| Its runtime entry is not built. | `DS/packages/hyperpipe/codemode/package.json:14` declares `main: lib/index.js`, but `lib/` contains only `tsconfig.tsbuildinfo` and `lib/types/**` (including `lib/types/index.js`); there is no `lib/index.js`. By contrast `sandbox/lib/index.js` and `tool-binaries/lib/index.js` exist. |

### 6.5 The existing gateway stays

The `mcp-server-codemode` row is present (`PRF/cordis.patch.yml:6-15`), and a real Studio session recorded the gateway's tools: decompressing `~/.dsh/sessions/--home-celos-hyperpipe-dsh-studio-workspace--/mcpcheck-1796692288936/session.v4.jsonl.zstd` lists `mcp__codemode__describe`, `mcp__codemode__execute`, `mcp__codemode__refresh`, `mcp__codemode__search`, `mcp__codemode__status` (and `list_mcp_resources` / `read_mcp_resource` from the MCP resource surface). This is the Super-Anything gateway path described in `APP/docs/codemode-architecture.md`; it is independent of the HyperPipe `codemode` package.

### 6.6 PTC root registry vs native tools

**UNRESOLVED.** Two readings:

- **Reading A (comment):** "each binary is a native bin_* tool under the PTC root registry" (`PRF/cordis.patch.yml:16-17`).
- **Reading B (composition):** `tool-registry-ptc` is declared `disabled: true` in the base bundle (`DS/packages/bundle/base/cordis.patch.yml:543-545`) while `tool-registry-native` is declared with no `disabled` flag (`:540-541`). The SDK app documents native tool execution as the default and says PTC requires passing the PTC root overlay (`DS/packages/bundle/sdk-app/README.md:26`); that overlay disables native and enables PTC (`DS/apps/cli/config/examples/ptc.yml:1-5`). Studio passes no overlay: `APP/ui/src/lib/harness.ts` has no patch or preset option (only `STUDIO_DSH_*` env configuration at `:31-41`).

Session evidence points to B but is not clean: the decompressed `mcpcheck-1796692288936` session has a request tool list of 40 native tool names (`apply_patch` … `write`) with no `run_code` definition, while its system prompt contains the single line "work in Code Mode — write `run_code` programs". Whether that prompt line is stale or a runtime overlay adds PTC outside the profile files is not established; a recursive grep finds the phrase in neither the `APP` nor the `DS` tree (only in unrelated caches and other agents' logs outside them). The tool-binaries row works either way: under PTC its tools become `run_code` SDK methods (`DS/packages/hyperpipe/tool-binaries/README.md:3`), under native they are direct tools.

---

## 7. What each remaining piece would need

| Piece | Current state | What it would need |
|---|---|---|
| **`tool-binaries`** | Loaded row with four binaries (§6.2). | Nothing for the current set. Adding a binary means one manifest entry with an absolute path (`DS/packages/hyperpipe/tool-binaries/src/index.ts:102-123`) in `PRF/cordis.patch.yml`. |
| **`sandbox` service** | Row present, subprocess rung (§6.3). | A consumer: a model-facing tool (or other code) that calls `ctx.hyperpipeSandbox.execute({ code, invoke })` and answers inner tool calls (`src/index.ts:296-310`; `src/execute.ts:37-46`). Without one the pool is only a service. |
| **`sandbox` bwrap rung** | `confinement: subprocess` because bwrap fails here (`PRF/cordis.patch.yml:29-41`). | A runtime where `bwrap --unshare-net` can configure its network namespace; then `confinement: bwrap` or `auto` (`DS/packages/hyperpipe/sandbox/src/index.ts:90-94`, `:155-162`). No code change: the argv is already built (`src/confinement.ts:72-83`). |
| **`codemode` (TS)** | Not loaded, not symlinked, runtime entry unbuilt (§6.4). | 1) A runtime build producing `lib/index.js` (package.json `main`). 2) A profile symlink or install. 3) A row under `- insert:` with a required absolute `endpoint` and optional `scope`/`ttlMs`/`returnCap`/`headers`/`requestTimeoutMs`/`maxPages` (`src/index.ts:54-80`; `resolveConfig` rejects anything else, `:114-139`). 4) An MCP 2026-07-28 Streamable HTTP endpoint to talk to — see the UNRESOLVED entry below. It would not replace the existing gateway: it registers two additional tools (`mcp_search`, `mcp_execute`) and does not run free-form code (`DS/packages/hyperpipe/codemode/README.md:62-69`). |
| **Existing gateway** | Loaded and observed in a session (§6.5). | Nothing; it is the app's current code-mode path and stays. |
| **Python reference harness** | Complete CLI runtime (`PY/run_agent.py:30-80`), vendored into the sidecar. | To run it here: an OpenAI-compatible SSE LLM URL and an MCP 2026-07-28 HTTP endpoint. Its defaults are `http://127.0.0.1:8080/v1` and `http://127.0.0.1:8090/mcp` (`:69-73`); on this host port 8090 is `llama-server` (observed via `ss`), an OpenAI-compatible LLM, not an MCP server, so the default `--mcp-url` has no matching listener. |
| **Python-only techniques** | `speculator.py`, `replay.py`, `context_mgr.py`, `dag_executor.py` exist only in the Python reference among the sources of this map; the three TS packages' `src/` listings contain no counterpart. | A TypeScript owner and consumer per technique, or keep the Python harness as the only runtime that exercises them. The design document maps them to native `dsh` owners (`/home/celos/hyperpipe-dsh/docs/superpowers/specs/2026-12-04-hyperpipe-dsh-design.md:61-68`). |
| **Pause/approval path** | The profile sets `permission.defaultPreset: danger-full-access` and `approval.policy: never`, commenting that the Studio UI has no approval bridge yet (`PRF/cordis.patch.yml:43-52`). Both `codemode` (`PausedState`) and `sandbox` (`status: 'paused'`) surface pauses to their caller. | A host approval bridge if paused calls are ever to reach the user; otherwise callers must treat pauses as terminal. |

**UNRESOLVED — which MCP HTTP endpoint the `codemode` package would target.** Two readings:

- (a) An external `mcpn-proxy` endpoint: the module docstring says the bridge speaks to a "`mcpn-proxy` endpoint" (`DS/packages/hyperpipe/codemode/src/index.ts:3-4`), the README example uses `http://127.0.0.1:8790/mcp` (`README.md:13`), and the plugin test stub uses the same URL (`tests/plugin.spec.ts:19`). No `mcpn-proxy` implementation or listener was found in this checkout or on this host.
- (b) The local Super-Anything gateway: it is the app's existing code-mode server, but it speaks stdio (`PRF/cordis.patch.yml:10-15`; `APP/.mcp-cli-bridge/codemode/server.js:1-8`), so it cannot be reached by an HTTP-only transport (`DS/packages/hyperpipe/codemode/src/types.ts:52-57`) without a stdio-to-HTTP adapter.

No evidence in the sources decides between them.

---

## 8. Sidecar provenance and boundary rules

| Rule | Evidence |
|---|---|
| The sidecar has zero third-party dependencies (stdlib only). | `SVC/pyproject.toml:19-21` |
| Version `0.3.0` is pinned in three places that must agree. | `SVC/VERSION:1`, `SVC/pyproject.toml:7`, `SVC/provenance.json:3`; enforced at `SVC/scripts/verify_vendored.py:71-76` |
| Every vendored module's sha256 must match the manifest; no new `*.py` file is allowed. | `SVC/scripts/verify_vendored.py:78-87`; `SVC/README.md:93-104` |
| `hyperpipe_worker.py` must be byte-identical to `sandbox_os._WORKER_CODE` (leading newline stripped). | `SVC/scripts/verify_vendored.py:89-96`; origin recorded at `SVC/provenance.json:56-60` |
| Never edit the vendored tree; re-vendor from upstream instead. | `SVC/README.md:106-120`; `SVC/provenance.json:8` |
| `--check` runs the boundary check plus the real-worker smoke test; `--print-paths` emits `HYPERPIPE_PYTHON`, `HYPERPIPE_WORKER`, `HYPERPIPE_SIDECAR_ROOT`. | `SVC/scripts/install.sh:20-31` |
| The smoke test proves handshake, tool round-trip, paused round-trip and confinement (only `lo` inside `--unshare-net` when bwrap works). | `SVC/tests/smoke_worker.py:90-151` |

The two peers of the NDJSON protocol are the Python `OSSandboxedExecutor`, which spawns `_WORKER_CODE` through `python -c` (`PY/hyperpipe_mcp3/sandbox_os.py:162-174`), and the TypeScript host, which spawns the file (`DS/packages/hyperpipe/sandbox/src/confinement.ts:102-111`). The boundary check exists so the two cannot silently diverge (`SVC/scripts/verify_vendored.py:10-14`).

---

## 9. Evidence log (this session)

| Check | Command | Observed |
|---|---|---|
| Vendored bytes match reference | `diff -rq PY/hyperpipe_mcp3 SVC/hyperpipe_mcp3` | Only `__pycache__/` entries differ; exit 1 from those. |
| bwrap present | `which bwrap && bwrap --version` | `/usr/bin/bwrap`, `bubblewrap 0.9.0`. |
| bwrap netns usable | `bwrap --unshare-net --ro-bind / / --dev /dev --proc /proc --tmpfs /tmp --die-with-parent true` | Exit 1: `bwrap: loopback: Failed RTM_NEWADDR: Operation not permitted`. |
| Detection vs capability | `python3 -c "... detect_confinement_mode()"` | `os_bwrap_unshare_net` (presence-based, `sandbox_os.py:80-83`). |
| Profile package links | `ls -la PRF/node_modules/@deepseek-ai/` | `dsh-hyperpipe-sandbox -> DS/packages/hyperpipe/sandbox`; `dsh-tool-binaries -> DS/packages/hyperpipe/tool-binaries`. |
| Binary manifest resolves | `test -x /usr/bin/{jq,file,zstd,xxd}` | All four executable. |
| TS runtime entries | `find DS/packages/hyperpipe/*/lib -maxdepth 1 -type f` | `sandbox/lib/index.js` and `tool-binaries/lib/index.js` exist; `codemode/lib/index.js` does not. |
| Gateway tools in a real session | `zstd -dc ~/.dsh/sessions/.../mcpcheck-1796692288936/session.v4.jsonl.zstd \| grep -o '"name":"..."'` | `mcp__codemode__{describe,execute,refresh,search,status}` among 40 tool names in the request; no `run_code` definition. |
| No `bin_*` in recorded sessions | decompress all studio sessions, grep `bin_jq\|bin_file\|bin_zstd\|bin_xxd` | No match; the profile rows are newer (mtimes 23:14–23:22) than every recorded session (≤ 21:19). |
| Host versions | `node --version`, `python3 --version` | This shell: Node v22.23.5, Python 3.12.3. The live dsh web process runs `/home/celos/.nvm/versions/node/v24.22.3/bin/node` (observed via `ps`); dsh requires Node ^24.22.3 (`APP/ui/harness-profile/INTEGRATION.md:60-61`). |

---

## 10. UNRESOLVED index

| # | Question | Readings | Deciding evidence absent |
|---|---|---|---|
| U1 | Which MCP HTTP endpoint would the TS `codemode` package (or `run_agent.py --mcp-url`) target? | (a) external `mcpn-proxy` (`codemode/src/index.ts:3-4`, `README.md:13`) vs (b) the stdio-only Super-Anything gateway (`PRF/cordis.patch.yml:10-15`). | No `mcpn-proxy` found; no HTTP MCP listener for the gateway. |
| U2 | Is the PTC root registry active in Studio sessions? | (a) profile comment says bin_* are under PTC (`PRF/cordis.patch.yml:16-17`) vs (b) base disables PTC, native is default, no overlay is passed (`DS/packages/bundle/base/cordis.patch.yml:540-545`, `DS/packages/bundle/sdk-app/README.md:26`, `DS/apps/cli/config/examples/ptc.yml:1-5`). A session shows native tool definitions but a "work in Code Mode" prompt line. | A post-change session's actual tool list. |
| U3 | Is bwrap usable on this machine? | (a) installed and detected: `/usr/bin/bwrap`, `detect_confinement_mode() == os_bwrap_unshare_net` (`sandbox_os.py:80-83`) vs (b) invocation fails in this runtime with RTM_NEWADDR EPERM (reproduced here; `PRF/cordis.patch.yml:29-33`). | A bwrap probe outside this session's confinement. |
| U4 | Is `tool-binaries` model-visible in Studio sessions? | (a) the profile row declares it loaded (`PRF/cordis.patch.yml:18-28`) vs (b) no session log contains `bin_jq`/`bin_file`/`bin_zstd`/`bin_xxd` (all logs predate the row). | A post-change session transcript. |
