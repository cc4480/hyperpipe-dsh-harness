# HyperPipe code-mode (`@deepseek-ai/dsh-hyperpipe-codemode`)

The HyperPipe code-mode plugin is a DSH function plugin that puts a two-tool model
surface (`mcp_search`, `mcp_execute`) over an MCP `2026-07-28` HTTP endpoint. The
endpoint owns the tool catalog and runs the tools; the plugin owns catalog TTL
enforcement, `tools/list` sanitization, the 40,000-character return cap with
handles, pause tracking, and a routing hint. It mirrors the MCP3 gate design the
Python sidecar carries in
`services/hyperpipe-mcp3/hyperpipe_mcp3/bridge.py`.

| Fact | Value | Source |
|---|---|---|
| Package | `@deepseek-ai/dsh-hyperpipe-codemode` `0.2.3-alpha.3` | `codemode/package.json` |
| Plugin name | `hyperpipe-codemode` | `codemode/src/index.ts:33` |
| Injects | `tools` | `codemode/src/index.ts:36` |
| Model tools | `mcp_search`, `mcp_execute` | `codemode/src/index.ts:39-42, 316-320` |
| Transport | one HTTP `POST` per request, JSON body | `codemode/src/types.ts:51-67`, `src/http.ts:32-47` |
| Config | 7 fields, `endpoint` required | `codemode/src/index.ts:54-80` |
| Tests | 9 files / 70 tests pass (`vitest run packages/hyperpipe/codemode/tests`) | observed 2026-12-07 |

The package has no default export: it exports `name`, `inject`, `Config`, and
`apply` (`src/index.ts:32-36, 71-80, 311-320`), which is the function-plugin form
the DSH Loader expects.

## The two model-facing tools

### `mcp_search`

Lists the endpoint's catalog through a TTL-bounded `tools/list` fetch
(`src/index.ts:182-225`).

| Input | Type | Meaning |
|---|---|---|
| `query` | string, optional | Case-insensitive substring matched against tool names and descriptions; empty lists the first page |
| `limit` | integer, optional | Maximum matches, default 20, enforced 1-100 |

| Output | Meaning |
|---|---|
| `toolCount` | Total tools in the catalog (not just matches) |
| `tier` | Router verdict for a single call against this catalog: `direct_tool_call` at 16 tools or fewer, `tool_search_only` above |
| `listed` | Number of matches returned |
| `tools[]` | `{ name, description }` for each match |

The rendered text is a `tool_count=<n> tier=<tier>` header plus one
`- name: description` line per match, with the description clipped to 160
characters in the rendered line (`src/index.ts:168-176, 217`). The structured
value keeps the sanitized description (up to 1,024 characters,
`src/sanitize.ts:18-19`). Matching is a plain substring scan, not ranked search
(`src/gate.ts:87-97`). No input schema is returned: the model gets names and
descriptions only, unlike the app's current gateway, which has a separate
`describe` tool.

### `mcp_execute`

Calls tools, runs a batch, or resolves a capped result (`src/index.ts:227-309`).

| Input | Type | Meaning |
|---|---|---|
| `tool` + `arguments` | string + JSON object | One call |
| `calls[]` | array of `{ tool, arguments }` | Batch; each entry needs `tool` |
| `parallel` | boolean | Selects the batch audit tag only: `true` → `codemode.dag`, otherwise `codemode.sptc` |
| `handle` | string | Resolve a previous capped result locally; takes precedence over calls |

| Output | Meaning |
|---|---|
| `status` | `ok` or `paused` |
| `text` | Tool text, batch sections `[n] tool`, or the paused summary |
| `isError` | The endpoint marked the MCP result as an error |
| `capped` | The payload overflowed the cap and is behind `handle` |
| `fullLength` | Payload length before capping |
| `handle` | `hdl_<10 hex>`, present only when capped |

Behavior worth knowing:

- A single call is tagged `codemode.execute`; a batch is tagged `codemode.sptc`
  (chain) or `codemode.dag` (fan-out) (`src/index.ts:283, 291-295`).
- Batch entries always run concurrently through `Promise.all`; `parallel` changes
  the audit tag, not the concurrency (`src/index.ts:292-295`).
- An `input_required` result returns `paused` with `seq`, `tool`, `resume_id`, and
  the server's payload; the tool body does not run (`src/index.ts:284-286, 296-299`;
  `src/mrtr.ts:54-131`). A batch reports the first pause it finds.
- There is no model-facing resume argument. `MCP2026BridgeGate.resume(pause)` is a
  host API (`src/gate.ts:203-212`); the host must call it with the pause state.
- `handle` resolution is local to the plugin's `HandleStore` and performs no HTTP
  request (`src/index.ts:270-273`, `src/gate.ts:214-221`).

## MCP endpoint contract

The plugin is an MCP client for exactly two JSON-RPC methods: `tools/list` and
`tools/call`. `McpMethod` also types `initialize`, `notifications/initialized`,
and `ping`, but the bridge never sends them (`src/protocol.ts:19-20`; the only
request builders are `src/catalog.ts:255-260` and `src/gate.ts:190-195`).

### Transport

- One HTTP `POST` per request, always. No GET, no SSE stream, no session.
- The endpoint must be an absolute `http:` or `https:` URL
  (`src/index.ts:114-123`).
- The response must be HTTP 2xx and a plain JSON-RPC object. The client sends
  `Accept: application/json, text/event-stream`, but it parses the whole body with
  `JSON.parse`; an SSE-framed body fails as `E_MCP_PROTOCOL`
  (`src/protocol.ts:198-207`; `src/http.ts:42-46`).
- The JSON-RPC `id` in the response is not checked. Each POST must answer its own
  request (`src/protocol.ts:198-213`; `src/gate.ts:241-252`).

### Headers

Every request carries the protocol set from `mcpHeaders()` (`src/protocol.ts:145-155`):

| Header | Value |
|---|---|
| `Content-Type` | `application/json` |
| `Accept` | `application/json, text/event-stream` |
| `MCP-Protocol-Version` | `2026-07-28` |
| `Mcp-Method` | `tools/list` or `tools/call` |
| `Mcp-Name` | Tool name, only on `tools/call`; must match `[A-Za-z0-9_.-]{1,128}` or the call fails before the wire with `E_MCP_HEADER` |
| `X-Audit-Tag` | `codemode.<stage>`, only on `tools/call`; stages are `search`, `execute`, `sptc`, `paste`, `dag` |

Configured `headers` are merged first, so the protocol headers win a name
collision (`src/gate.ts:245`; `src/catalog.ts:259`). `tools/list` carries no
`Mcp-Name` and no audit tag (`src/protocol.ts:152-153`). There is no OAuth flow,
no credential template expansion, and no environment expansion in header values.

### Request bodies

```json
{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}
{"jsonrpc":"2.0","id":2,"method":"tools/list","params":{"cursor":"..."}}
{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"pc_read_file","arguments":{"path":"/a.ts"}}}
```

### `tools/list` result requirements

The result must be an object with a `tools` array; each entry needs a non-empty
string `name` (`src/catalog.ts:277-286`). Optional per-page fields
(`src/catalog.ts:287-293`, `src/types.ts:18-28`):

| Field | Effect |
|---|---|
| `ttlMs` | Trust lifetime in ms; read from the first page only; non-negative numbers accepted, anything else falls back to the configured `ttlMs` |
| `cacheScope` | `public` shares one catalog across scopes; anything else is treated as `private` |
| `nextCursor` | Non-empty string requests the next page; `maxPages` bounds the loop |

Every page is fetched before the catalog is stored. Exceeding `maxPages` throws
`E_CATALOG_STALE` and keeps no partial catalog (`src/catalog.ts:207-239`).

### `tools/call` result requirements

The result is decoded by `extractText` and `ok()` (`src/gate.ts:58-72, 232-239`):

- `content` text blocks are joined with newlines.
- Otherwise `structuredContent` is serialized as pretty JSON.
- Otherwise the whole result is serialized.
- `isError: true` is passed through as `isError`.
- `inputRequired`, `input_required`, or `type: 'input_required'` turns the call
  into a pause instead (`src/mrtr.ts:26-52`).

### Error surface

| Error | Cause |
|---|---|
| `E_MCP_HEADER` | Invalid tool name for `Mcp-Name` |
| `E_MCP_HTTP` | Non-2xx HTTP status |
| `E_MCP_PROTOCOL` | Body is not a JSON-RPC object |
| `E_MCP_RPC` | JSON-RPC `error` member; carries `rpcCode` and `data` |
| `E_CATALOG_STALE` | Expired catalog plus a failed refresh, bad page, or page overflow |
| `E_UNKNOWN_HANDLE` | Handle never minted or evicted |
| `E_ALREADY_RESUMED` | A pause is resumed twice |
| `E_ROUTING` | Router input invalid (empty calls, bad tool count) |

### What the endpoint must not require

Because the client skips `initialize` and sends no session header, the endpoint
must answer `tools/list` and `tools/call` in a fresh process with no handshake and
no `Mcp-Session-Id`. A server that enforces the MCP initialization lifecycle, or
that only replies over SSE, is not compatible with this bridge even if it is a
valid MCP Streamable HTTP server.

The far side named by the README is `mcpn-proxy` (`codemode/README.md:3-5`).
No `mcpn-proxy` implementation exists in this checkout: a name search under
`/home/celos` to depth 5, excluding `node_modules`, found nothing.

## Configuration

`Config` is a Schemastery object (`src/index.ts:71-80`) and `resolveConfig`
re-checks the values at apply time (`src/index.ts:108-139`).

| Field | Schema | Default | Meaning and effect |
|---|---|---|---|
| `endpoint` | `string`, required | none | Absolute `http`/`https` MCP endpoint; the URL of every POST |
| `scope` | `string` | `default` | Key for private catalogs; must be non-empty after trimming. Public catalogs use an internal key instead (`src/catalog.ts:20-21, 232-233`) |
| `ttlMs` | non-negative integer | `60000` | Trust lifetime when the server omits `ttlMs`; `0` means the catalog is always expired |
| `returnCap` | integer 1-40000 | `40000` | Emitted-character budget; the hard ceiling is `RETURN_CAP` (`src/handles.ts:10-11`) |
| `headers` | string dictionary | `{}` | Extra headers on every request, e.g. `Authorization` |
| `requestTimeoutMs` | positive integer | `30000` | Per-request `AbortSignal.timeout` (`src/http.ts:27-41`) |
| `maxPages` | positive integer | `20` | Bound on `tools/list` pages per catalog |

Load fails on a relative or non-HTTP endpoint, an empty `scope`, a `returnCap`
outside 1-40,000, a negative `ttlMs`, a non-positive `requestTimeoutMs`, or a
non-positive `maxPages` (`src/index.ts:114-138`; exercised in
`tests/plugin.spec.ts:73-90`).

Example row (see [Patch row for a local endpoint](#patch-row-for-a-local-endpoint)):

```yaml
- id: hyperpipe-codemode
  name: '@deepseek-ai/dsh-hyperpipe-codemode'
  config:
    endpoint: http://127.0.0.1:8790/mcp
    scope: studio
```

## Internal design

- **Catalog sync** (`src/catalog.ts:134-295`): per-scope in-memory store, TTL from
  the server or config, public/private sharing, and fail-closed refresh. An
  expired catalog is never served; a failed refresh raises `E_CATALOG_STALE`.
- **Return cap** (`src/handles.ts:49-180`): payloads over the cap move into a
  FIFO `HandleStore` (64 entries) and the model gets a preview plus a footer naming
  `hdl_<10 hex>`. Handles die with the process.
- **Sanitizer** (`src/sanitize.ts:137-200`): strips ANSI/control sequences, chat
  template tokens, instruction-carrying tags, and instruction phrases from
  descriptions and nested schema descriptions. It neutralizes and counts; it does
  not drop the tool.
- **Router** (`src/router.ts:47-74`): one call on a surface of 16 or fewer tools
  is `direct_tool_call`; one call above 16 is `tool_search_only`; two or more calls
  are `code_mode` (`sptc` for a chain, `dag` for a fan-out).
- **Pauses** (`src/mrtr.ts:54-131`): in-process ledger, monotonic `seq`, exact-once
  claim; a restart loses pending resumes.

## Difference from the app's current Super-Anything code-mode gateway

The app's current gateway is a stdio MCP server (`.mcp-cli-bridge/codemode/server.js`)
registered through `@deepseek-ai/dsh-mcp-manager/server` as `serverName: codemode`
(`ui/harness-profile/cordis.patch.yml:6-15`). The model therefore sees
`mcp__codemode__{search,describe,execute,refresh,status}`. Its implementation is
`core.mjs`: five tools (`core.mjs:602-646`), free-form async JavaScript in
`node:vm` with per-server proxies and `codemode.call(...)` (`core.mjs:572-600`),
lazy upstream connections that idle out (`core.mjs:299+`), a cached catalog in
`.catalog.json`, an 8,192-character truncation ceiling (`core.mjs:49, 567-570`),
a scope/engagement gate, and append-only call and scope audits. At the time of
writing its self-report is 546 tools across 15 upstreams (`.status.json`).

| Dimension | Current Super-Anything gateway | HyperPipe codemode |
|---|---|---|
| DSH integration | MCP stdio client via `mcp-manager`; tools named `mcp__codemode__*` | Native DSH function plugin; tools named `mcp_search`, `mcp_execute` |
| Model tools | `search`, `describe`, `execute`, `refresh`, `status` | `mcp_search`, `mcp_execute` |
| Execution | Arbitrary async JS in `node:vm`; loops, filters, pagination, proxy namespaces | Structured `{tool, arguments}` calls, batches, or a handle; no code execution |
| Catalog | Built by `refresh` into `.catalog.json`; search reads the in-memory index | Fetched from the endpoint with `tools/list` under a TTL |
| Stale catalog | Reported by `status` but still searchable | Fail closed with `E_CATALOG_STALE` |
| Search | Tokenized scoring with domain hints, expansion, curated boost | Case-insensitive substring match, limited to 100 |
| Schemas | `describe(tool)` returns the full input schema | Not exposed; only name and description |
| Tool descriptions | Upstream text passed through | Sanitized and counted |
| Large results | Truncated at 8,192 characters with a marker | Capped at 40,000, full payload resolvable by handle |
| Approval / MRTR | None in the gateway | `input_required` becomes a pause with a resume id |
| Upstream ownership | Gateway owns 15 configured upstreams, spawned lazily and idled out | Endpoint owns everything behind the URL |
| Auth | Local process plus scope/engagements | `headers` config, e.g. `Authorization` |
| Audit | `.calls.jsonl` plus scope audit | `X-Audit-Tag` header only |
| Persistence | Catalog, status, trace files; config hot reload | In-memory catalog, handles, and pauses |

They are not substitutes: the current gateway is a local process manager and a
JavaScript code-mode runtime, while HyperPipe codemode is a thin, hardened
protocol client that delegates the catalog and execution to an HTTP peer.

## Can it be loaded natively without an external endpoint?

**No, not as shipped.** "Native" in this wave means a DSH plugin row or in-process
code, not a new port or bridge. The plugin is native in the row sense, but it
cannot run without an endpoint:

1. `endpoint` is a required config field (`src/index.ts:73`), and `resolveConfig`
   rejects a missing, relative, or non-HTTP URL (`src/index.ts:114-123`).
2. `apply()` always builds the gate through `createGate(config)` (`src/index.ts:316-320`),
   and `createGate` uses `createFetchTransport` unless a transport argument is
   supplied (`src/index.ts:147-158`).
3. The fetch transport always POSTs to `request.url` over HTTP
   (`src/http.ts:32-47`), and both the gate and the catalog POST to `endpoint`
   (`src/gate.ts:241-252`; `src/catalog.ts:255-260`). There is no stdio, unix
   socket, or in-memory transport.
4. The only alternate transport is an injected `McpTransport` function for tests
   (`src/types.ts:66-67`; `tests/support/stub.ts`). `apply` never exposes it, so a
   profile row cannot supply one.
5. DSH's shipped MCP surfaces do not provide an HTTP MCP server to point at.
   `dsh-mcp-client` and `dsh-mcp-manager` are clients whose transports are
   `stdio` and `streamable-http` (`mcp-client/src/index.ts:61-104`). The native MCP
   server `dsh-cua-mcp` is stdio-only (`packages/experimental/cua-mcp/README.md:12, 31`).
   The in-process Streamable HTTP MCP server appears only in the mcp-client e2e
   fixture (`packages/mcp/mcp-client/tests/mcp-client.e2e.ts:473-523`).
6. The existing Super-Anything gateway is stdio (`server.js:58-59`; profile row
   `transport: stdio`), so it cannot be the endpoint without an HTTP wrapper.
7. The Python MCP3 sidecar is not an endpoint either: `MCP2026BridgeGate` takes an
   injected `transport_call` (`services/hyperpipe-mcp3/hyperpipe_mcp3/bridge.py:39-43`),
   and the worker speaks NDJSON on stdin/stdout, not MCP
   (`services/hyperpipe-mcp3/README.md` wire contract).

A loopback endpoint (`http://127.0.0.1:.../mcp`) is local, not remote, but it is
still a separate HTTP listener. The only way to avoid that listener is new
in-process code that calls `createGate(config, transport)` with an in-process MCP
transport, and no such transport or wrapper exists in this checkout.

### Loadability of the row itself

Observed on 2026-12-07. The profile changes concurrently, so re-check before relying
on these rows.

| Check | Result | Evidence |
|---|---|---|
| Package resolves from the studio profile | FAIL | `~/.dsh/profiles/studio/node_modules/@deepseek-ai/` contains only `dsh-hyperpipe-sandbox` and `dsh-tool-binaries` |
| Built entry point exists | FAIL | `package.json` `main`/`exports` point to `lib/index.js`; `lib/` contains only `types/` and `tsconfig.tsbuildinfo` |
| Endpoint-free mode exists | FAIL | `src/index.ts:114-123, 316-320` |
| Existing Super-Anything gateway still registered | PASS | `~/.dsh/profiles/studio/cordis.patch.yml:6-15` (unchanged by this document) |

One-line fixes: symlink the package into the profile's `@deepseek-ai` directory
and build it so `lib/index.js` exists, then add the row with a loopback endpoint.

## Patch row for a local endpoint

This is the exact row for a loopback endpoint, following the profile's
`insert:` rule (`~/.dsh/profiles/studio/cordis.patch.yml`):

```yaml
- insert:
    - id: hyperpipe-codemode
      name: '@deepseek-ai/dsh-hyperpipe-codemode'
      config:
        endpoint: http://127.0.0.1:8790/mcp
        scope: studio
        ttlMs: 60000
        returnCap: 40000
        headers: {}
        requestTimeoutMs: 30000
        maxPages: 20
```

`8790` is the package's own documented example, not a running service
(`codemode/README.md:13`; tests use it as a stub URL). The row is valid
configuration, but `mcp_search` fails until an HTTP MCP server listens at that
URL and answers `tools/list` and `tools/call` as described above.

If pointing at the live loopback gateway on `:8091` instead, add its bearer
header:

```yaml
- insert:
    - id: hyperpipe-codemode
      name: '@deepseek-ai/dsh-hyperpipe-codemode'
      config:
        endpoint: http://127.0.0.1:8091/mcp
        scope: studio
        headers:
          Authorization: 'Bearer <gateway token>'
```

`:8091` answered `GET /health` with
`{"ok":true,"service":"codemode-gateway",...}` and rejected an unauthenticated
`POST /mcp` with `401` when checked. That gateway exposes its own two tools
(`search`, `execute`, `parrot/node-kit/gateway/gateway.mjs:68-91`), not the
Super-Anything catalog. `headers` values are
literal strings: the plugin does not expand `${VAR}` or credentials, so a token
written here is a secret stored in the profile.

## Source map

| Topic | Files |
|---|---|
| Plugin surface and tools | `codemode/src/index.ts` |
| Wire vocabulary | `codemode/src/protocol.ts` |
| Catalog TTL | `codemode/src/catalog.ts` |
| Gate, cap, pauses | `codemode/src/gate.ts`, `src/handles.ts`, `src/mrtr.ts` |
| Router | `codemode/src/router.ts` |
| Sanitizer | `codemode/src/sanitize.ts` |
| HTTP | `codemode/src/http.ts` |
| Package docs | `codemode/README.md` |
| Current app gateway | `.mcp-cli-bridge/codemode/{server.js,core.mjs}`, `ui/harness-profile/`, `docs/codemode-architecture.md` |
| Python MCP3 peer | `services/hyperpipe-mcp3/hyperpipe_mcp3/bridge.py` |
