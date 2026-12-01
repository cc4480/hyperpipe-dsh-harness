# Code Mode in This Install — Full Architecture Report

**Host:** `celos` (Linux) · **Workspace:** `/home/celos/anything-suite` · **DSH:** `0.2.3-alpha.3` · **Gateway:** `codemode` 0.3.0

**Catalog snapshot:** 650 tools across 14 upstream servers, generated `2026-11-30T07:28:09.942Z` · **Report date:** 2026-11-30 (America/Monterrey)

> This report describes the code-mode architecture that is actually running in this environment, not a generic design. Every claim is tied to a file, a line, a live self-report, or a trace record. Where something is an inference or an estimate, the text says so.

> **Update 2026-12-01:** the live catalog is now 654 tools across 15 upstreams;
> the new `parrot` upstream exposes all 5,333 Parrot binaries through
> `parrot.search` / `info` / `help` / `run`. See `node-kit/FIRE-REPORT.md` in
> the parrot-ai repo for the per-binary fire evidence.


## 1. Executive summary

'Codemode' in this install is **one name for three nested code-mode layers**, and understanding any one of them in isolation misses the design:

| \# | Layer | Entry point the model can call | Executor | What it solves |
| - | - | - | - | - |
| 1 | **DSH PTC root** (programmatic tool calling) | `run_code` — the *only* directly callable tool | Node REPL/worker, TypeScript type-stripped | Removes per-tool schemas from the prompt and makes every tool a function in one generated SDK |
| 2 | **codemode MCP gateway** | `mcp__codemode__search`, `describe`, `execute`, `refresh`, `status` | `node:vm` context inside the gateway process | Replaces 650 upstream tool schemas with 5 meta-tools and a cached catalog |
| 3 | **Upstream MCP servers** | tool names inside `execute`, e.g. `rea.list_strings(...)` | 14 stdio child processes (plus 40 CLI wrappers and 17 binaries) | Actual capabilities: reverse engineering, desktop control, documents, web, orchestration |


The result is that a single model step can orchestrate arbitrarily many tool calls: the model writes a TypeScript program (`run_code`), that program calls `mcp__codemode__execute`, and that inner program loops over the 650-tool catalog. Only the generated SDK declaration list and whatever the program explicitly `inspect`s enter the model's context, instead of 650 tool schemas.

Concrete numbers measured in this install:

- **1** directly callable tool (`run_code`), **5** gateway meta-tools, **650** upstream tools.

- **14** configured upstreams, of which **0** were connected at the moment of inspection — connections are lazy and close after 10 idle minutes.

- The cached catalog is **1,138,888 bytes**. The gateway's own five schemas are roughly 2 KB of text — a working estimate of the context saving, though not a byte-for-byte comparison because the DSH SDK also lists binding names.

- **1,161** upstream calls are in the append-only trace (`2026-11-29T18:46Z` → `2026-12-01T03:35Z`), and **565** scope decisions are in the scope audit.

- The report itself was produced through this stack: `run_code` → `tools.bash` / `tools.read` / `tools.grep` → files. The architecture is self-demonstrating.

### Why this shape, in one paragraph

Tool catalogs grow faster than context windows. Exposing 650 MCP tools directly costs every request the full schema text, forces the model to choose among near-duplicate names (`rea` and `rea-android` share 117 tool names), and starts 14 processes at boot. Code mode converts *tool selection* into *programming*: the model discovers tools at runtime (`search` → `describe`), writes a program that calls only what it needs, filters/joins/paginates inside that program, and returns a small shaped value. The gateway adds laziness (processes start on first use), one long-lived MCP connection, a uniform calling convention, and a single auditable choke point for policy.


## 2. What 'code mode' means here: three nested layers

### 2.1 The model-facing contract

In this session the system prompt says: *'`run_code` is the only tool you can call directly — a tool call naming any other tool fails.'* The tool list is therefore one entry (`run_code`); every other capability is a **program-only binding** resolved as `tools.<name>(args)` inside the program. This is DSH's PTC (programmatic tool calling) root registry, mounted by the `ptc-all` agent preset.

### 2.2 The two JavaScript engines

There are two distinct execution environments, and conflating them is the most common source of confusion:

|  | DSH PTC runtime | codemode gateway sandbox |
| - | - | - |
| Language | TypeScript, type-stripped, erasable syntax only | Plain JavaScript (`node:vm`) |
| Process | Managed Node process per Agent, `persistent-in-memory` REPL | Inside the gateway process, a fresh `vm` context per `execute` |
| Lifetime | Retained across programs for the Agent (variables survive) | Discarded after each `execute` (only the tool result returns) |
| Boundary | OS file sandbox at process launch, approvals on nested calls | Explicitly **not** a security boundary (`core.mjs:15`) |
| Entrance | `run_code({code, description})` | `mcp__codemode__execute({code})` |
| Output | `inspect(...)` captures text/images into the model turn | Returns JSON `{ok, ms, calls, logs, truncated, result}`; the outer program decides what to inspect |


So a normal step is: outer TypeScript program → `await tools.mcp__codemode__execute({code})` → inner JavaScript program → `codemode.call('rea.list_strings', {...})` → upstream MCP call. Values cross each boundary as lossless JSON.

### 2.3 Why the gateway is not redundant with PTC

PTC could call the 14 MCP servers directly if they were mounted as DSH MCP clients. It does not, for three reasons visible in the composition:

1. **One connection instead of fourteen.** DSH's `dsh-mcp-client` would mount each server separately (`mcp__rea__*`, `mcp__alterego__*`, ...), each with its own lifecycle, timeouts and reconnects. The gateway owns all of that once.

2. **Discovery at runtime.** PTC's SDK is generated from the tools the Agent sees. Without the gateway that SDK would contain 650 declarations. With it, the SDK contains five, and `search` reads a cache without spawning anything.

3. **Policy and evidence in one place.** The scope gate, the call trace, the catalog and the status heartbeat all live at the gateway, so an audit answers 'what left this box' from one file (`scope-audit.jsonl`).


## 3. Topology and process model

```
┌──────────────────────────────────────────────────────────────────────┐
│ Model turn                                                           │
│   run_code  (DSH PTC root; only direct tool)                         │
│     └─ tools.mcp__codemode__execute({ code })                        │
└───────────────────────────────┬──────────────────────────────────────┘
                                │ MCP stdio (JSON-RPC)
┌───────────────────────────────▼──────────────────────────────────────┐
│ codemode gateway  (node server.js, pid per DSH host)                 │
│   server.js  — owns Server + StdioServerTransport, re-imports core   │
│   core.mjs   — catalog, search, sandbox, upstream pool, scope gate   │
│     ├─ node:vm context  ← your inner program                         │
│     │    ├─ codemode.call('rea.list_strings', {...})                 │
│     │    └─ rea.list_strings({...})        (namespace proxy)        │
│     ├─ .catalog.json   (650 tools; read by search, no processes)     │
│     ├─ upstreams.json  (14 servers; hot-reloaded on mtime change)    │
│     ├─ .calls.jsonl    (append-only call trace)                      │
│     └─ .status.json    (heartbeat for external watchers)             │
└───────────────────────────────┬──────────────────────────────────────┘
                                │ lazy stdio spawn on first use
   ┌────────────┬───────────────┼───────────────┬──────────────┐
   ▼            ▼               ▼               ▼              ▼
 rea        alterego        cli-bridge      webcrawl      ... 10 more
 (274)      (109)           (40 wrappers)    (10)          (650 total across 14)
```

Observed process chain at inspection time (two DSH hosts, two gateways):

```
662843  dsh --profile web --port 7777 --no-open        (this GUI)
  └─ 662869  node server.js   (cwd .../.mcp-cli-bridge/codemode, 15 min old)

650030  DeepAI Code desktop --profile acp              (desktop app)
  └─ 650056  node server.js   (cwd same, 47 min old)
```

Two consequences follow directly from that chain:

- **The gateway is per DSH host process, not a shared daemon.** Each host spawns its own `server.js` child, keeps its own in-RAM catalog snapshot, its own upstream pool, and its own idle timers. Coordination happens only through the files on disk (`upstreams.json`, `.catalog.json`, `.status.json`, `.calls.jsonl`).

- **The disk is the integration surface.** A `refresh` in one gateway rewrites `.catalog.json`, so the other gateway sees new tool names only after its own `refresh` or a restart — it loads the catalog once at module import (`core.mjs:124`). Hot reload covers config changes, not catalog changes made by another process.


## 4. Layer 1 — the DSH PTC root (`run_code`)

### 4.1 Composition

`/home/celos/Desktop/dsh-ptc-all/cordis.patch.yml` inserts the agent preset `ptc-all` (lines 4-12) and, at lines 127-128, mounts the root registry:

```
- id: tool-registry-ptc
  name: '@deepseek-ai/dsh-tool-registry-ptc'
```

The preset is installed into the web profile as a local package (`@local/dsh-ptc-all`, linked from the profile's `package.json:7`). The preset keeps the normal tools — bash, fs, fs-search, jobs, schedule, skill, goal, planning, compaction, delegation, web, todo, present, document, plugin manager — and the PTC root turns all of them into SDK bindings.

### 4.2 What the model sees

From `@deepseek-ai/dsh-tool-registry-ptc` README (`README.md:28`, `:106-125`):

- One tool schema, `run_code`, with `code`, `description`, `timeoutMs`, and an optional `sandbox_permissions` + `justification` pair when wider access is requested.

- A generated TypeScript SDK that declares every tool in scope. The declarations are *program-only*; naming one as a direct tool call fails as `UNKNOWN_TOOL` before policy, approval or execution (`README.md:67`).

- Instructions that `inspect(...values)` is how output reaches the model; intermediate values stay execution-local.

Bindings are pinned per model step: the first binding query freezes the definitions the step declared, so the SDK, the program and its nested calls all agree. A binding replaced mid-step fails as `UNKNOWN_TOOL` until the next step (`README.md:67`).

### 4.3 Runtime and limits

The runtime in use is the Node provider, `@deepseek-ai/dsh-ptc-runtime-node` (installed with DSH `0.2.3-alpha.3`). Its documented default is `executionMode: persistent-in-memory` (`dsh-ptc-runtime-node` README:52) — a scoped REPL per Agent that keeps variables across programs — and this session's prompt confirms that retention: it states that variables and functions remain in memory between calls. Defaults that matter here (`dsh-ptc-runtime-node` README:55-60):

| Setting | Default | Meaning in practice |
| - | - | - |
| `timeoutMs` | 120,000 | Elapsed deadline including nested tool and approval waits |
| `maxTimeoutMs` | 600,000 | Hard ceiling when the model passes `timeoutMs` |
| `maxOutputBytes` | 67,108,864 | Captured logs + result budget (64 MiB) |
| `maxOldGenerationSizeMb` | 512 | V8 heap limit |
| `maxPendingCalls` | 128 | Simultaneous host binding calls |
| `maxSubCallsPerMinute` | 1,024 | 2,048 total calls at the 120 s default; exceeded calls abort the program |
| `maxParallelSubCalls` | 10 | Parallel-safe calls inside one program; `1` means serial |


The call allowance is a *total* per program, not a rolling window (`README.md:39`). The next attempt after exhaustion terminates the whole program through the runtime abort path — catching the error cannot keep it running.

### 4.4 Sandbox and approvals

The Node runtime applies the session's file sandbox policy at process launch and reports `result.sandbox` (`README.md:71`, `:89`). In this session the DSH file policy is `danger-full-access`, and approval prompts are disabled, so nested mutating calls run without a prompt — a configuration fact that matters for any risk assessment of the stack. The PTC runtime itself is not the isolation boundary; the OS sandbox is, and here it is wide open by choice.

### 4.5 Errors the model will actually see

| Code / text | When |
| - | - |
| `ABORTED` / `AbortError` / `Error: tool call aborted` | Caller cancelled; retained runtime reports whether variables were preserved |
| `CODE_RUN_FAILED` | Runtime rejection, syntax error, timeout, allowance exhaustion |
| `CODE_RUN_UNAVAILABLE` | Registry context disposed (plugin unloaded) |
| `INVALID_ARGS` / `ToolArgsError` | Blank description, invalid `timeoutMs`, or `sandbox_permissions` on a runtime without support |
| `UNKNOWN_TOOL` | A binding called as a direct tool, or a definition replaced mid-step |


Programs are never replayed automatically; completed tool effects are not undone (`README.md:77`, `:79`). That rule is the operational reason the trace and scope logs matter: after a failed program, the ledger, not the program, tells you what happened.


## 5. Layer 2 — the codemode MCP gateway, in detail

### 5.1 Files and responsibilities

Root: `/home/celos/super-anything/.mcp-cli-bridge/codemode/`

| File | Lines | Role |
| - | - | - |
| `server.js` | 63 | Bootstrap: creates the MCP `Server`, serves `tools/list`, routes `tools/call` to `core.dispatch`, owns the stdio transport, hot-reloads `core.mjs` every 5 s, writes the boot heartbeat |
| `core.mjs` | 705 | All behaviour: config, catalog, search, tool resolution, upstream pool, sandbox execution, scope integration, tracing, status |
| `scope.mjs` | 193 | Fail-closed authorization gate for outbound targets, engagement files, audit log |
| `upstreams.json` | 207 | Generated config for the 14 upstreams (source: `manifest.json`) |
| `.catalog.json` | ~1.1 MB | Generated tool catalog: name, description, inputSchema per tool |
| `.calls.jsonl` | 1,161 lines | Append-only per-upstream-call trace |
| `.status.json` | — | Self-report heartbeat written at boot and after `execute` / `refresh` / `status` |
| `engagements/*.json` | — | Authorization records; `README.md` defines the schema |
| `engagements/scope-audit.jsonl` | 565 lines | One line per scope decision (allow and deny) |
| `binbridge.mjs`, `superagent-bridge.mjs` | 116 / 133 | Small MCP servers used as upstreams |
| `evals.mjs` | 227 | Self-test: asserts the 5-tool surface, catalog health, a real jq run, the `rm` refusal, scope behaviour |


### 5.2 The bootstrap/core split (why edits do not drop the connection)

`server.js` imports `core.mjs` with a cache-busting query (`?v=<mtime>`, line 24), serves every request through `core.dispatch`, and every 5 s compares the file mtime (lines 42-56). On change it re-imports the module and swaps the reference. A broken edit logs `core-reload-failed` and keeps the old core serving; `server.js` itself cannot be hot-swapped because the MCP client ties its connection to the child lifetime. That asymmetry is deliberate and documented in the install notes: a process swap yields `Not connected`.

### 5.3 The five model-facing tools

`core.mjs:577-621` defines them; the gateway's MCP server advertises exactly these (`evals.mjs` asserts the set).

| Tool | Input | Returns | Starts upstreams? |
| - | - | - | - |
| `search` | `{query, limit?}`; empty query lists the first tools; limit clamped 1-50, default 12 | `[{tool, args, description}]` — name, compact signature, ≤200-char description | No. Reads the cached index |
| `describe` | `{tool}` | `{tool, description, inputSchema}` (full JSON Schema) | No |
| `execute` | `{code, timeout_ms?}` | `{ok, ms, calls, logs, truncated, result}` | Only the tools the program calls |
| `refresh` | `{}` | `{tools, servers: {name: count or error}}` | Yes, all of them, in parallel |
| `status` | `{}` | Catalog size/servers/staleness, config mtime, per-upstream connected/lastError/idleMs, limits | No |


Each upstream tool is addressed as `<server>.<tool>` — `rea.list_strings`, `alterego.screenshot`, `cli-bridge.searx_search`. DSH exposes the five as `mcp__codemode__<name>`; under PTC they are SDK bindings (`tools.mcp__codemode__execute`).

### 5.4 Catalog, index and search

At import the gateway reads `.catalog.json` once (`core.mjs:115-124`) and flattens it into entries `{server, name, tool, description, inputSchema, signature, domainWords, curated}` (`:187-201`). `summariseSchema` (`:105-111`) renders `arg*:type, ...` so a one-line signature is available without shipping the schema.

`search` (`:219-262`) is a small, tuned lexical ranker, not an embedding search:

- Query tokens are lowercased, deduplicated, stop-worded, and stemmed for plurals (`normToken`, `:180-185`).

- Synonyms expand a token via `EXPAND` (`:136-148`): `screenshot` to capture/screen; `ocr` to parse/extract/document; `ticket` to route/tickets; `groups` to group/toolset/toolsets.

- Score per token, best match wins: exact full name +50; exact name segment +10; name substring +4; server-name match +3; domain word from the capability map +4; description hit +IDF (computed over the whole catalog, `:203-217`, `:224`).

- Shaping rules: curated entry tools +5; a read-intent query (`read`, `list`, `show`, ...) penalizes mutating tool names -3 (`:250-251`); rea-android is penalized -2 unless the query mentions android/apk/adb/frida/dex (`:253-255`).

- Ties break by matched-token count, then name. An empty query returns the first `limit` entries.

Domain words and curated entries come from `capability-map.json` (`loadHints`, `:156-178`), so the generated skill layer and the search ranker share one source of truth.

`resolveTool` (`:268-288`) accepts an exact `server.tool`, a unique suffix (`list_strings` when only one server has it), or a single fuzzy substring match. Ambiguity is an error, not a guess. An unknown name reports the catalog size and tells the caller to `search` first — which is why the discovery ladder is search, describe, execute.

### 5.5 Execution: the `node:vm` sandbox

`execute` (`:547-575`) builds a fresh context per call:

```
vm.createContext({
  codemode, console: sandboxConsole, setTimeout, clearTimeout,
  JSON, Math, Date, Buffer, URL, TextEncoder, TextDecoder,
  ...namespaces,
}, { codeGeneration: { strings: false, wasm: false } })
```

- **Namespaces**: one object per configured upstream, with each tool sanitized into a legal identifier (`sanitize`, `:79-86`; reserved words get a trailing underscore). So `rea.list_strings` becomes `rea.list_strings(...)` and a tool named `throw` cannot produce illegal code.

- **`codemode` object**: `call(name, args)`, `search(query, limit)`, `describe(name)`, `tools()` (`:524-532`). Every call is recorded in `recorder.calls` and returned as `calls`.

- **No filesystem, no network, no `process`** inside the context. Code generation from strings is disabled, so `eval`/`Function` cannot reopen it. The comment at `core.mjs:15` is explicit: node:vm is a fault/API boundary, not a security boundary, for local use only.

- **Two clocks**: `vm.runInContext(..., {timeout: 5000})` bounds only the synchronous prefix; an async `Promise.race` cap bounds total elapsed time (default and cap from `CODEMODE_EXEC_TIMEOUT_MS`, here 300,000 ms). `setTimeout` in the context is the host timer, so awaiting it works.

- **Console capture**: `console.log/error/warn` append strings to `logs` instead of writing to the gateway stderr; the result carries them back.

- **Result projection**: the program is wrapped in an async IIFE (`:554`); the resolved value is JSON-stringified (strings pass through), then truncated at `MAX_RESULT_CHARS` = 8,192 (`:49`, `:542-545`). A cut JSON body is invalid JSON — the known truncation failure mode.

### 5.6 Upstream lifecycle: lazy, single-flight, idle-closing

`class Upstream` (`:290-405`) is the whole connection manager:

- `ensure()` returns the live client or starts one connection, with a shared `connecting` promise so concurrent calls do not spawn twice (`:300-311`).

- `connect()` builds either a `StdioClientTransport` (command/args/cwd/env) or a `StreamableHTTPClientTransport` (URL/headers), then runs `client.connect`. Startup is retried `CONNECT_ATTEMPTS` times (3) with 500 ms x attempt-number backoff (`:320-357`). Stdio stderr is discarded, so upstream chatter never corrupts the JSON-RPC stream.

- `touch()` resets a 600,000 ms idle timer; expiry closes the client and logs `idle-close` (`:313-318`, `:359-365`). `unref()` means an idle timer never keeps the process alive.

- `call()` retries transport failures once (reconnect), but never retries a tool-level error: repeating a side effect the tool already refused is worse than returning the refusal (`:367-404`). Both outcomes are traced; a tool refusal deliberately does not mark the upstream unhealthy (`:390-394`).

Because of this design, `status` at rest legitimately shows all 14 upstreams not connected with `idleMs: null`. That is a healthy lazy gateway, not a failure.

### 5.7 Config hot reload and status

`loadConfigs` (`:88-103`) drops disabled entries, `codemode` and `anythingmcp` (the `SKIP` set, `:51`), and entries whose `platforms` array excludes the current OS. `${VAR}` and `${VAR:-default}` are expanded in every string (`:60-75`), with `CODEMODE_ROOT`, `CODEMODE_REPOS` and `NODE_BIN` derived at runtime so the file stays portable.

`reloadConfigsIfChanged` (`:624-635`) compares the config mtime on every `status` and `execute`; on change it closes all connections, rebuilds the pool and marks the catalog stale. `statusReport` (`:638-679`) also reports the catalog stale when its mtime is older than the config mtime — across restarts, not just in memory.

### 5.8 The scope gate (`scope.mjs`)

Every call passes `checkScope(server, tool, args)` before the upstream is touched (`core.mjs:496-504`). The gate is fail-closed:

1. **Classify** (`scope.mjs:93-117`):

   - targeted — `cli-bridge` scan tools by `target`/`url`, `webcrawl` read tools by `url`, `api-anything` call tools by `url|target|site`, and the network binaries `nmap nuclei ffuf gobuster sqlmap nikto whatweb gh yt-dlp` through `binbridge.run_binary` / `binary-anything.binary_run`.

   - read — search/fetch without a specific target (`webcrawl.web_search`, `cli-bridge.searx_search`, `api-anything.find_sites`, `alterego.browser_navigate`), or any other tool whose string arguments contain an http(s) URL.

   - local — everything else, including all rea/craft/rust/document tools.

2. **Local hosts are free**: `localhost`, `127.x.x.x`, `::1`, `0.0.0.0` never need an engagement (`:41`, `:153-156`).

3. **Targeted with no resolvable target is denied** — an unverifiable scan is refused (`:164-167`).

4. **Engagements** are JSON files with `targets` (exact host, `*.suffix`, IPv4 CIDR, or `*` only with `unrestricted: true`), `expires_at`, and `allow: {targeted, read}`. Every external target must be covered, and the matching `allow` flag must be true. A read with no target requires an engagement that covers the literal `search-engine` (`:169-182`).

5. **Audit**: every verdict, allow or deny, is appended to `engagements/scope-audit.jsonl` (`:186-191`), and a denial raises `SCOPE DENIED (<tool>): <reason>` with `code = SCOPE_DENIED` (`core.mjs:500-503`).

This is host-level authorization, not prompt-level. It is why a `web_search` can fail while `rea.list_strings` succeeds in the same program: search is a read with no target and needs an engagement; the local analysis tool does not.

### 5.9 Trace and truncation

`trace()` (`:411-422`) appends `{ts, server, tool, ms, ok, error}` to `.calls.jsonl`; when the file passes ~4 MB it keeps the last 2,000 lines (checked on a 1% sample of calls). The trace is the only place tool-level refusals are visible, because the model only sees the error string.

Results are capped at 8,192 chars, deliberately aligned with DSH's tool-result pruner threshold of 8,192 (`core.mjs:47-49` vs `cordis.patch.yml:224-229`): a larger result would be paid for in tokens and then discarded by the pruner. The cap is a hard cut with a `--- TRUNCATED (n chars) ---` suffix, so structured results must be shaped before return, not truncated after.


## 6. Layer 3 — what sits behind the gateway

### 6.1 The 14 upstreams

Counts are from `.catalog.json` (`2026-11-30T07:28:09.942Z`); launch details from `upstreams.json`.

| Upstream | Tools | Launched as | Purpose |
| - | -: | - | - |
| `rea` | 274 | `node scripts/rea.mjs mcp` | Reverse engineering: Ghidra/IDA-class analysis, strings, procedures, native metadata |
| `rea-android` | 117 | same scripts, Android checkout | APK/DEX/ADB/Frida analysis |
| `alterego` | 109 | `python pc-agent-stdio.py` with `PC_AGENT_PYTHON` | Desktop control: screenshot, windows, input, clipboard, shell, files |
| `cli-bridge` | 40 | `cli-bridge-rs` binary | App-agnostic wrappers: parse, convert, scan, MCP tooling, caps management, SearXNG search |
| `craft-anything` | 30 | `craft-anything-cli mcp` | Clean-room rebuild workflow |
| `rust-anything` | 25 | `rust-anything mcp` | JS/TS to Rust migration workflow |
| `superagent` | 14 | `node superagent-bridge.mjs` to HTTP bridge on :9401 | Orchestrator: routes, tickets, evals, settings, prompts |
| `webcrawl` | 10 | `node dist/bin.js` (`WEBCRAWL_MODE=local`) | Search, read, map, crawl, extract, rerank |
| `api-anything` | 9 | `node dist/cli.js mcp --no-learn` | Learned website APIs: sites, operations, calls |
| `understand-anything` | 6 | Node MCP entry | Code knowledge graph: status, search, explain, diff, dashboard |
| `autonomy-anything` | 6 | Node MCP entry, shared superagent bridge | Queue/loop/submit goals |
| `binary-anything` | 4 | Node MCP entry | App-owned binary catalog: list/info/help/run |
| `skarn` | 3 | `skarn serve` | Tool discovery: search, docs, execute |
| `binbridge` | 3 | `node binbridge.mjs` | Stable whitelist over 17 binaries: list/help/run |


**Note on `toolLoading`:** every upstream entry in `upstreams.json` carries `toolLoading: eager` or `on-demand` (inherited from the manifest), but `grep -c toolLoading core.mjs` returns 0. The gateway ignores the field and always lists the full tool set of every enabled upstream during `refresh`; eager/on-demand only affects DSH's own MCP client (`cordis.patch.yml:24`). This is a harmless but misleading piece of config, worth cleaning up.

### 6.2 `cli-bridge`: 40 wrappers that turned commands into tools

`tools.json` (generated from `manifest.json.wrappers`) defines command templates with typed params; `cli-bridge-rs` exposes each as an MCP tool. The 40 names group as follows:

- **Repo/caps self-management:** `repo_status`, `repo_list`, `caps_list`, `caps_verify`, `caps_gen`, `caps_doctor`, `caps_matrix`, `caps_show`.

- **Documents and media:** `parse_document`, `doc_convert`, `img_convert`, `media_probe`.

- **Network assessment:** `scan_ports`, `fingerprint_web`, `scan_web_server`, `scan_templates`, `fuzz_paths`, `enum_paths`, `scan_sqli` — all routed through the scope gate.

- **MCP authoring:** `mcp_generate`, `mcp_analyze`, `mcp_quick`, `mcp_validate`, `mcp_eval`.

- **Rust migration:** `rust_anything_analyze`, `rust_bridge`, `rust_diff`, `rust_bench`, `rust_report`.

- **Craft:** `craft_doctor`, `craft_commands`, `craft_capabilities`, `craft_triage`, `craft_report`.

- **Research:** `searx_search` (bounded to 8 results by its script), `understand_build_graph`, `jadx_decompile`.

### 6.3 Binaries: two paths, one whitelist

`binaries.json` lists 17 executables: `jadx nuclei ffprobe ffmpeg yt-dlp soffice convert jq zstd nmap sqlmap nikto gobuster ffuf whatweb gh skarn`. Two MCP surfaces run them:

- `binbridge` (3 tools) — the stable built-in used by evals and existing callers.

- `binary-anything` (4 tools) — the app-owned catalog that also carries app CLIs; `binary_run` is scope-classified identically.

Anything not on the list is refused with an explicit message naming the known set. That refusal is the single most frequent failure in the trace (see §9.2), and it is the control working as intended: 156 of the 157 failed `binbridge.run_binary` calls are `unknown binary rm`.


## 7. End-to-end walkthroughs

### 7.1 Discovery: which tool lists strings in a binary?

```
const hits = await tools.mcp__codemode__search({ query: 'list strings binary', limit: 5 });
inspect(hits);
```

Inside the gateway: no process starts; `search` reads the in-RAM index built from `.catalog.json`, ranks `rea.list_strings` high (name segments `list`/`strings` plus the rea domain hint), and returns signatures such as `limit:number, filter:string`. The next step is `describe({tool: 'rea.list_strings'})` for the exact schema, then execution.

### 7.2 One program, many calls

```
const out = await tools.mcp__codemode__execute({
  code: `
    const tools = await codemode.search('rea strings', 3);
    const first = await codemode.call(tools[0].tool, { limit: 5 });
    return { picked: tools.map(t => t.tool), sample: first };
  `,
  timeout_ms: 30000,
});
inspect(out);
```

Sequence: outer `run_code` to `mcp__codemode__execute` to `dispatch`, which increments `inFlight`, reloads config if changed, clamps the timeout, and runs the vm program; the program's `search` hits the cache; `callTool` resolves the name, runs `checkScope`, calls `Upstream.ensure()` (spawns `rea`, completes the MCP handshake), calls `client.callTool` (300 s budget), coerces the text response to JSON, returns it into the vm, which JSON-stringifies and truncates at 8,192. `calls: ['rea.list_strings']` and `ms` accompany the value.

### 7.3 Fan-out with parallelism

Read-only calls may overlap: `Promise.all` inside the inner program maps to PTC's `maxParallelSubCalls` contract at the outer layer and to concurrent MCP calls at the gateway. Mutating calls should stay sequential — the gateway does not reorder them, and neither retry rule undoes a completed side effect.

### 7.4 Failure walkthroughs

| Attempt | What the caller sees | Where it is recorded |
| - | - | - |
| `binbridge.run_binary {name:'rm', args:['-rf','/tmp/x']}` | `unknown binary 'rm'. Known: jadx, nuclei, ...` | `.calls.jsonl` with `ok:false` |
| `webcrawl.web_search` with no engagement | `SCOPE DENIED (webcrawl.web_search): no active engagement permits read calls` | `scope-audit.jsonl` with `allow:false` |
| Program exceeds 300 s | `execution timed out after 300000ms`; the outer `run_code` may abort first at 120 s | outer runtime diagnostics; the inner result may never return |
| 20 KB JSON returned | text cut at 8,192 with a truncation suffix; JSON.parse fails downstream | gateway result, no server-side error |
| Upstream killed mid-call | one reconnect attempt, then the tool error; `lastError` appears in `status` | `.calls.jsonl`, `.status.json` |


### 7.5 When to use the gateway, and when not to

| Task | Best path | Why |
| - | - | - |
| Read or edit a known file | native `read` / `write` / `edit` | no process, no truncation, no JSON round trip |
| Run a shell command | native `bash` | direct and observable in the same sandbox |
| App-specific action (rea, craft, webcrawl, ...) | matching `cap-*` skill, then `search` -\> `describe` -\> `execute` | typed MCP tool with domain semantics and gates |
| Bulk catalog question (for example, how many tools lack a schema) | one `execute` program | loop and filter next to the data, return only the answer |
| Whitelisted binary from a non-DSH client | `binbridge` / `binary-anything` | the whitelist and the trace are the point |
| Cross-app pipeline (crawl, parse, analyse) | one `execute` program composing servers | removes round trips and intermediate payloads |


Patterns that hold up inside `execute`:

- Discover first. `search` then `describe`; never guess a tool name.

- Parallelise only read-only calls with `Promise.all`; keep mutating calls sequential.

- Return counts and small samples, not raw payloads. The 8,192-char cap is not a formatting suggestion.

- Wrap an expected failure in `try/catch` inside the program when the next call does not depend on it.

- Keep the program inside the outer `run_code` timeout, or raise `timeout_ms` on both layers (see §12).

For this report, almost all reading used the native `bash`/`read`/`grep` bindings and only the self-report used the gateway. That is the intended division: code mode is for orchestration and app tools, not for replacing file I/O.


## 8. Configuration pipeline and generated knowledge

### 8.1 One source of truth

`manifest.json` (64 KB, `version: 1`) is declared as *'Single source of truth. Edit here, then run: node caps.mjs gen'* (`manifest.json:2-3`). It holds:

| Section | Count | Consumer |
| - | -: | - |
| `upstreams` | 14 | `codemode/upstreams.json` |
| `wrappers` | 40 | `tools.json` for `cli-bridge-rs` |
| `binaries` | 17 | `codemode/binaries.json` |
| `guidance` | 16 wired apps | `capability-map.json`, `cap-*` skills |


`caps.mjs` renders each generated file exactly as its consumer expects (`caps.mjs:37-44`) and can prove there is no drift:

```
cd ~/super-anything/.mcp-cli-bridge
node caps.mjs gen       # write upstreams.json, tools.json, binaries.json
node caps.mjs verify    # fail on any drift from manifest.json
node caps.mjs doctor    # environment checks
node caps.mjs map       # catalog -> capability-map.json + cap-* skills
node caps.mjs map --check  # fail on skill/map drift
```

`verify` compares a stable-sorted JSON projection of each file against the rendered manifest (`caps.mjs:69-83`); `map --check` compares the *substance* of the map and every skill text, ignoring the volatile `generatedAt` field (`caps.mjs:303-321`). Both are wired into the install's self-check, so configuration drift fails a check rather than surprising a model.

### 8.2 The generated knowledge layer

`buildMap` (`caps.mjs:157-191`) joins the manifest's `guidance` with the **live catalog**: it counts tools per wired app, computes `unique_count` by counting each tool name across the whole catalog (rea and rea-android share 117 names, so those are not unique), and replaces entry-tool names with the first sentence of their live description. Output: `capability-map.json` (16 apps, 650 entries, 531 unique names).

From that map it writes one skill per app plus `cap-routing`, 17 skills in total (`caps.mjs:281-301`). Each `SKILL.md` is generated with a fixed shape (`caps.mjs:197-253`): trigger/description frontmatter, order of operations, a *Start here* table of entry tools, gates, rules, and a *Wiring* block that names the upstream, its tool count, its unique count, the docs path, and the literal discovery recipe `codemode.search(...) -> describe -> execute`.

A generated example (`cap-rea/SKILL.md:10-45`) shows the pattern: an ordered workflow (`binary_session`, `open_binary`, `binary_overview`, ...), four entry tools, the provider gate, and wiring that states *'274 tools, the largest surface; search by family: inspect\_, list\_, compare\_, trace\_'* with *'157 unique names'*.

### 8.3 The feedback loop

```
manifest.json ──gen──▶ upstreams.json ──▶ gateway runtime
      │                 tools.json     ──▶ cli-bridge-rs
      │                 binaries.json  ──▶ binary-anything / binbridge
      │
      └──map (with live .catalog.json)──▶ capability-map.json ──▶ search hints (loadHints)
                                      └──▶ 17 cap-* skills ──▶ model's skill catalog
```

Two consequences are easy to miss:

1. **Search ranking is generated knowledge.** `loadHints` (`core.mjs:156-178`) reads `capability-map.json` at gateway boot, so domain words and curated entry tools from the manifest influence `search` scores. Editing guidance changes discovery behaviour without touching code.

2. **Skills cannot drift from the served catalog** unless `map --check` is skipped. The map is built from `.catalog.json`, not from a hand-written list, so a removed tool drops out of the skill and its count.


## 9. What is actually used — evidence from the running system

### 9.1 Call trace (`codemode/.calls.jsonl`)

Window: `2026-11-29T18:46:05Z` to `2026-12-01T03:35:16Z` (about 33 hours). Totals: **1,161 calls, 974 ok, 187 failed, 152 distinct tool names, all 14 upstreams exercised.**

| Upstream | Calls | ok | fail | Share |
| - | -: | -: | -: | -: |
| binbridge | 477 | 320 | 157 | 41% |
| cli-bridge | 190 | 189 | 1 | 16% |
| superagent | 168 | 164 | 4 | 14% |
| alterego | 113 | 100 | 13 | 10% |
| rea | 62 | 60 | 2 | 5% |
| autonomy-anything | 37 | 34 | 3 | 3% |
| rea-android | 33 | 32 | 1 | 3% |
| craft-anything | 19 | 19 | 0 | 2% |
| understand-anything | 19 | 17 | 2 | 2% |
| others (webcrawl, api-anything, rust-anything, skarn, binary-anything) | 43 | 39 | 4 | 4% |


The hottest individual tools tell the same story: `superagent.orchestrator_read` (164), `binbridge.list_binaries` (161), `binbridge.run_binary` (315 combined ok+refused), `cli-bridge.searx_search` (156), then a long tail (`alterego.system_info` 15, `alterego.hot_reload` 13, `autonomy-anything.autonomy_status` 11, `skarn.search` 8, `rust-anything.analyze` 5).

Interpretation: the gateway is used primarily as (a) an orchestration console for the superagent loop, (b) a uniform binary runner, and (c) a web-search facade. The 274-tool rea surface is the largest catalog but only 5% of calls — catalog size does not predict demand, which is exactly why runtime search beats prompt-time enumeration.

### 9.2 Refusals are visible and intentional

156 of the 157 failed `binbridge.run_binary` calls are the whitelist refusing `rm` (`unknown binary 'rm'. Known: jadx, nuclei, ...`). This is the control working: an agent repeatedly tried the obvious Unix escape hatch, and the binary catalog refused it every time while continuing to serve `jq`, `ffprobe`, `jadx` and the rest. The remaining failure is an unrelated tool error.

### 9.3 Scope audit (`engagements/scope-audit.jsonl`)

565 decisions. Breakdown of denials: **87** `no active engagement permits read calls` and **1** `no active engagement covers 8.8.8.8`. The rest are allows, overwhelmingly `local tool`. The tail of the audit shows the mechanism working in real time:

```
allow true  local  binbridge.run_binary   local tool
allow false read   cli-bridge.searx_search  no active engagement permits read calls
allow true  read   cli-bridge.searx_search  engagement eval-temp-read
```

That is a denial followed by a temporary engagement (`eval-temp-read`) that authorizes the read class — the gate is not a static allow-list; it is an explicit, expiring authorization record.

### 9.4 The gateway self-report at inspection time

```
{
  "catalog": { "tools": 650, "servers": 14, "stale": false },
  "configured": 14,
  "upstreams": { "rea": { "connected": false, "idleMs": null }, ... },
  "limits": { "execTimeoutMs": 300000, "callTimeoutMs": 300000,
               "connectAttempts": 3, "idleMs": 600000, "maxResultChars": 8192 }
}
```

Zero connected upstreams at rest is the expected state, not a fault: the last call was more than the 10-minute idle window ago, or the gateway had just started.

### 9.5 The catalog sweep (`anything-suite/mcp-test/`)

Run 4 (`RUN4.md`) is a deliberately exhaustive sweep of the catalog: **536 upstream calls, 119 ok, 417 failed**, of which **386 are schema/validation** (calling tools with `{}`), 25 provider/target gated, 2 client timeouts, 4 other. rea alone absorbed 274 of those calls and rea-android another 117, mirroring their catalog weight. Two lessons recorded there are architectural, not incidental:

- Most catalog defects surface as *schema validation* failures, so a catalog refresh without schema linting ships broken tools into the search index.

- Long calls exist: nuclei 118 s, PDF parse 13.9 s, rea `binary_overview` 22.4 s, `mcp_generate` 6.8 s. The 300 s budgets (both `CODEMODE_EXEC_TIMEOUT_MS` and DSH `toolCallTimeoutMs`) are sized for these, above the MCP SDK's 60 s default.

### 9.6 Evidence generated by this report's own session

Every command behind this report ran as `run_code` to `tools.bash` / `tools.read` / `tools.grep`; one `mcp__codemode__status` call was made directly to the gateway. The report therefore also documents a working session: the nested layers are not theoretical.


## 10. Operations runbook

### 10.1 Verified health checks (read-only)

```
cd /home/celos/super-anything/.mcp-cli-bridge
node caps.mjs verify       # ok: 14 upstreams, 40 wrappers, 17 binaries - configs match the manifest
node caps.mjs map --check  # ok: capability map and 17 app skills match the manifest
systemctl --user is-active dsh-web.service   # active
```

From the model side, `mcp__codemode__status` is the single self-report to trust: catalog size, server count, staleness, config mtime, per-upstream state, and active limits. The same report is persisted to `codemode/.status.json` for watchers that must not spawn a gateway.

### 10.2 Adding or changing a capability

```
# 1. edit manifest.json only (upstreams / wrappers / binaries / guidance)
cd /home/celos/super-anything/.mcp-cli-bridge
node caps.mjs gen          # regenerate upstreams.json, tools.json, binaries.json
node caps.mjs verify       # fail on drift
node caps.mjs doctor       # environment sanity
node caps.mjs map          # rebuild capability-map.json + cap-* skills
# 2. refresh the gateway (model side)
#    mcp__codemode__refresh  -> re-lists every enabled upstream, rewrites .catalog.json
```

After `map`, new `cap-*` skills are indexed at the **next session start**, not mid-session (the skill catalog is built when a session opens). The config itself hot-reloads: no gateway restart is needed once `upstreams.json` changes.

### 10.3 What hot-reloads and what does not

| Change | Effect | Restart needed? |
| - | - | - |
| `upstreams.json` | mtime check before every `status`/`execute`; pool rebuilt, catalog marked stale | No |
| `core.mjs` | re-imported within 5 s; failed reload keeps the old core | No |
| `server.js` (transport/bootstrap) | owned by the MCP client connection | Yes — restart the DSH host |
| `.catalog.json` written by another gateway | this gateway keeps its in-RAM copy | `refresh` or restart |
| `capability-map.json` | read once at core import (`loadHints`) | `refresh` does not re-read it; restart |


That last row is a subtle gap: `refresh` rebuilds the tool index but *not* the search hints. A capability-map edit reaches `search` ranking only after the core module is re-imported or the host restarts.

### 10.4 Failure playbook

| Symptom | Likely cause | Check / fix |
| - | - | - |
| `unknown tool 'x'` | catalog does not contain it | `search` for the real name; `refresh` if a repo just changed |
| `ambiguous tool 'x'` | same suffix in rea and rea-android | use the full `server.tool` name |
| `SCOPE DENIED ... read calls` | no engagement with `allow.read` | add an engagement file, or scope the query differently |
| JSON parse error after a call | result cut at 8,192 chars | shape the value in the program; do not return raw payloads |
| `Not connected` on an upstream | transport died; one reconnect already attempted | inspect `status.upstreams[name].lastError`; check the spawn command |
| Catalog `stale: true` | config newer than catalog | `refresh` |
| Gateway idle but healthy | all upstreams closed after 600 s | expected; `status` shows `connected: false` |
| Tool result missing from trace | call never reached an upstream (blocked by scope or resolve) | check `scope-audit.jsonl` |


### 10.5 Backups and drift

The directory carries dated backups (`manifest.json.bak-pre-rewire-...`, `manifest.json.bak-pre-understand`, `upstreams.json.bak-*`, `tools.json.bak-*`). They are historical, not part of the runtime contract: only `manifest.json` plus `caps.mjs gen` is authoritative. Restoring a `.bak` file directly re-introduces drift and fails `caps.mjs verify`.


## 11. The second implementation in this workspace: AnythingMCP code mode

`/home/celos/anything-suite/anythingmcp` is a separate product — a multi-tenant MCP gateway — that implements the same *idea* with a much stricter trust model. It is present in the workspace but **not part of the live path**: no `anythingmcp` entry exists in `upstreams.json`, the gateway's `SKIP` set names `anythingmcp` explicitly (`core.mjs:51`), and the shipped `disable_anythingmcp.py` script exists to disable it in a desktop scratch config. The comparison is useful because it shows which choices in the local gateway are conveniences and which are safety properties.

### 11.1 How AnythingMCP runs a program

From `docs/code-mode.md` and `deploy/code-runner/README.md`:

- **Off by default.** Both the runner service (`CODE_RUNNER_URL`) and a per-server `codeMode` setting must be enabled; an unreachable runner means *refusal*, never in-process execution.

- **Two forms.** *Saved code tools* are ordinary MCP tools whose body is a stored program, with declared `uses` (connectors), `run as` (`invoker` re-checks the caller's permissions, `definer` runs with author curation and is admin-only), and an optional `allow write tools` flag. *Inline code* (`code_execute`) is a generic read-only tool gated by `codeMode: inline` plus the `inlineCode` role capability.

- **One capability inside the sandbox:** `amcp.search`, `amcp.describe`, `amcp.run`. `amcp.run` is governed exactly like a direct tool call — same role, same read/write rules, same audit.

- **Containment in depth:** the backend holds the secrets and answers every `amcp.*` call; a root supervisor spawns one unprivileged Deno child per run with `--deny-net --deny-read --deny-write --deny-env --deny-run --deny-ffi`, an import map that blocks every module specifier, a cleared environment, and a container with no egress. The run token never enters the environment or filesystem.

- **Limits and quotas:** per-run wall clock, memory, tool-call count and output caps; on Cloud, per-workspace monthly run and concurrency quotas, plus plan caps on saved code tools.

### 11.2 Local gateway vs AnythingMCP

| Dimension | Local `codemode` gateway | AnythingMCP code mode |
| - | :-: | - |
| Audience | One operator, one box | Multi-tenant workspaces, roles, billing |
| Untrusted code? | Model code is trusted-ish; `node:vm` is a fault boundary only (`core.mjs:15`) | Untrusted by construction; separate container, Deno permissions, uid drop |
| Egress control | Argument-level scope gate + engagement files | Container has no egress; backend owns all network access |
| Tool source | 14 local stdio MCP servers | Connectors/adapters owned by the workspace |
| Discovery | `search` / `describe` over a cached catalog | `amcp.search` / `amcp.describe` over the caller's allowed tools |
| Persistence | No run history beyond `.calls.jsonl` | `code_runs` rows and per-call audit |
| Governance | One operator's JSON engagement files | Roles, `codeMode` modes, plan caps, admin approval of proposed tools |
| Cost model | Free, local | Quotas and licence features (`maxCodeRunsPerMonth`, `maxCodeTools`) |


The local design is therefore best understood as a **developer's code-mode workbench**: maximal reach and minimal ceremony inside one trust domain. AnythingMCP is the same architecture hardened for code it does not trust and users it does not know.


## 12. Limits, risks and recommendations

### 12.1 What the architecture deliberately does not protect

| Risk | Evidence | Impact | Recommendation |
| - | - | - | - |
| `node:vm` is not a security boundary | `core.mjs:15` states it; context has host object references (`codemode`, namespaces) | Prompt-injected tool output can steer the model to call any tool the SDK exposes; only network egress is gated | Keep the gateway local; never expose this transport to an untrusted client. If that changes, move execution to a worker/container with a capability bridge |
| Scope classification is argument-shape based | `scope.mjs:93-117`: fixed per-tool argument tables, plus a URL regex over string args | A network tool that receives a hostname through an unlisted argument, or constructs a URL internally, can be classified local | Add a per-upstream `network: true` deny-by-default class; route egress through a proxy rather than inferring from arguments |
| Search needs an engagement to run | 87 `no active engagement permits read calls` denials, all read class | Routine research fails until an operator creates a file | Keep a time-boxed `allow.read` engagement for the search engine, or reclassify search explicitly and audit per query |
| Hard truncation can corrupt JSON | `MAX_RESULT_CHARS` 8,192 with a suffix (`core.mjs:542-545`) | A downstream `JSON.parse` fails with a misleading syntax error | Shape values in the program; make truncation JSON-aware (return `{ truncated: true, preview }`) |
| Two timeout budgets | outer PTC default 120 s; inner gateway 300 s (`cordis.patch.yml:19`) | A 200 s inner program is killed at the outer 120 s before the gateway replies | Pass `timeoutMs` on `run_code` for long gateway work; state the rule in the cap skills |
| Catalog snapshots diverge | catalog loaded once at import (`core.mjs:124`); `refresh` is per process | A newly refreshed gateway does not update another host's in-RAM index | Watch `.catalog.json` mtime like the config, or refresh all hosts after a catalog change |
| Schema quality is uneven | run 4: 386 of 417 failures were schema validation; superagent schemas omit required args (D2 in `mcp-test/COMPARISON.md`) | Models pick tools that cannot be called correctly | Lint schemas during `refresh` and surface per-tool warnings in the catalog |
| Name collisions | 650 entries, 531 unique names; rea and rea-android share 117 | Suffix resolution becomes ambiguous | Always qualify `server.tool` in generated skills and examples |
| Secrets in generated config | `upstreams.json` is `-rw-rw-r--` and contains a plaintext bridge token | Any local user can read it | `chmod 600`; replace the literal with `${SUPERAGENT_BRIDGE_TOKEN}` (expansion is supported, `core.mjs:60-75`) |
| Images are not forwarded as images | `toolText` (`core.mjs:435-442`) collects text blocks only | Image-only MCP results degrade to raw JSON text inside the 8,192-char cap | Add explicit image-block handling (base64 to attachment) or document that screenshots must be written to a file path |
| Dead accounting and dead config | `inFlight` is incremented and decremented but never read (`core.mjs:433`, `:689`, `:697`); `toolLoading` is ignored by the gateway | Misleading knobs and no concurrency visibility | Remove, or expose both in `status` |


### 12.2 What works well and should be preserved

- **Five meta-tools, stable names.** The model-facing surface has not grown as the catalog grew from 616 to 650 tools across earlier runs.

- **Lazy lifecycle.** Zero connected upstreams at rest; no boot storm; one idle rule for every server.

- **One choke point for audit.** `scope-audit.jsonl` answers the outbound question, `.calls.jsonl` answers the tool question, `.status.json` answers the health question.

- **Generate, verify, drift-check.** Config and skills are derived, and `caps.mjs verify` / `map --check` prove it.

- **Search without side effects.** Discovery never spawns a process; ranking is explainable (name segments, IDF, curated hints), unlike an opaque embedding index.

- **Fail-closed defaults.** Unknown tool, ambiguous name, unverifiable target, absent engagement — all deny rather than guess.

### 12.3 Prioritized next steps

1. **Harden the secret** in `upstreams.json` (file mode plus env reference). This is a one-line change with a real security payoff.

2. **Decide the read policy**: standing engagement vs code change. The current 87 denials are friction, not protection, when the operator always wants search available.

3. **Reload the catalog on mtime**, as config already does, so multiple hosts converge without restarts.

4. **Make truncation structured** and add a schema-lint warning list to `refresh`.

5. **Document the outer/inner timeout rule** in the generated skills, which are the model's operating manual.

6. **Remove dead knobs** (`toolLoading`, `inFlight`) or make them real.


## 13. Appendix

### 13.1 File map

| Path | Role | Key lines |
| - | - | - |
| `/home/celos/super-anything/.dsh-standalone/home/cordis.patch.yml` | Mounts the `codemode` MCP server into DSH | 4-24 |
| `/home/celos/Desktop/dsh-ptc-all/cordis.patch.yml` | `ptc-all` preset: all tools via one `run_code` | 127-128 |
| `/home/celos/super-anything/.mcp-cli-bridge/codemode/server.js` | MCP bootstrap, transport, core hot reload | 26-63 |
| `.../codemode/core.mjs` | Gateway implementation | 41-53, 187-262, 290-405, 509-621, 682-703 |
| `.../codemode/scope.mjs` | Fail-closed target authorization and audit | 93-117, 158-191 |
| `.../codemode/upstreams.json` | 14 upstream definitions (generated) | 1-207 |
| `.../codemode/.catalog.json` | 650-tool catalog snapshot | — |
| `.../codemode/.calls.jsonl` | 1,161-call trace | — |
| `.../codemode/.status.json` | Persisted self-report | — |
| `.../codemode/engagements/README.md` | Engagement schema and semantics | 1-30 |
| `.../.mcp-cli-bridge/manifest.json` | Single source of truth for config | 1-4, `upstreams`, `wrappers`, `binaries`, `guidance` |
| `.../.mcp-cli-bridge/caps.mjs` | gen / verify / doctor / map / skills | 22-26, 37-83, 157-321 |
| `.../.mcp-cli-bridge/capability-map.json` | 16 apps, 650 entries, 531 unique | — |
| `.../.mcp-cli-bridge/tools.json` | 40 CLI wrapper definitions | — |
| `/home/celos/super-anything/.dsh-standalone/home/skills/cap-*` | 17 generated skills | each `SKILL.md` |
| `/home/celos/anything-suite/mcp-test/RUN4.md` | Catalog sweep evidence | all |
| `/home/celos/anything-suite/anythingmcp/docs/code-mode.md` | Product code-mode spec | all |
| `/home/celos/anything-suite/anythingmcp/deploy/code-runner/README.md` | Containment model | all |


### 13.2 Glossary

| Term | Meaning here |
| - | - |
| **PTC** | Programmatic tool calling: DSH's root registry that exposes `run_code` and turns every tool into a typed program binding |
| **SDK** | The generated TypeScript declarations the model reads; program-only, not directly callable |
| **upstream** | One of the 14 MCP servers behind the gateway |
| **wrapper** | A CLI command turned into an MCP tool by `cli-bridge-rs` (40 of them) |
| **binary** | A whitelisted executable runnable via `binbridge` / `binary-anything` (17) |
| **engagement** | A time-boxed JSON authorization record covering external targets for the scope gate |
| **catalog** | The cached `{server: {tools: [{name, description, inputSchema}]}}` index |
| **meta-tool** | One of the gateway's five model-facing tools |
| **namespace proxy** | The per-upstream object inside the vm (`rea.list_strings(...)`) |
| **scope class** | `local`, `read`, or `targeted` — decides whether an engagement is required |
| **drift** | A generated file disagreeing with `manifest.json`, caught by `caps.mjs verify` |


### 13.3 Reproduce this report (read-only)

```
# live self-report (model side)
#   mcp__codemode__status({})
#   mcp__codemode__search({ query: 'list strings', limit: 5 })

cd /home/celos/super-anything/.mcp-cli-bridge
node caps.mjs verify && node caps.mjs map --check
jq -r '.servers | to_entries[] | [.key, (.value.tools|length)] | @tsv' codemode/.catalog.json | sort -k2 -rn
jq -s '{total:length, ok:(map(select(.ok))|length), tools:(map(.server+"."+.tool)|unique|length)}' codemode/.calls.jsonl
jq -r 'select(.allow==false) | .reason' codemode/engagements/scope-audit.jsonl | sort | uniq -c
ps -eo pid,ppid,etime,args | grep 'codemode/server.js\|node server.js' | grep -v grep
```

### 13.4 Observed snapshot used throughout

```
catalog tools      650
catalog servers    14
catalog bytes      1,138,888
catalog generated  2026-11-30T07:28:09.942Z
unique tool names  531
upstreams          14 configured
wrappers           40
binaries           17
exec timeout       300,000 ms
call timeout       300,000 ms
idle close         600,000 ms
max result chars   8,192
trace calls        1,161 (974 ok / 187 fail)
scope decisions    565 (88 deny)
gateway processes  2 (web :7777 and desktop ACP)
```

### 13.5 Scope of claims

Line numbers refer to the revisions present on 2026-11-30 (core.mjs mtime 2026-11-29 23:35, server.js 2026-11-29 11:11). Counts are a point-in-time snapshot; the trace and audit are append-only and will have grown. Nothing in this report was inferred from documentation alone where a live check was possible; the two places that remain documentation-based are the DSH PTC internals (package READMEs of the exact installed version) and AnythingMCP's product behaviour (its own docs, since it is not running here).
