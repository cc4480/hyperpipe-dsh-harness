# @deepseek-ai/dsh-hyperpipe-codemode

HyperPipe's code-mode bridge to an MCP `2026-07-28` endpoint. The model sees
two tools (`mcp_search`, `mcp_execute`) no matter how many tools the far side
exposes; the plugin carries the protocol contract underneath them.

## Use this package

```yaml
- id: hyperpipe-codemode
  name: '@deepseek-ai/dsh-hyperpipe-codemode'
  config:
    endpoint: http://127.0.0.1:8790/mcp
    scope: main
    ttlMs: 60000
    returnCap: 40000
    headers:
      Authorization: Bearer ${MCP_TOKEN}
```

| Field | Default | Meaning |
|---|---|---|
| `endpoint` | required | Absolute `http`/`https` MCP Streamable HTTP endpoint |
| `scope` | `default` | Scope key private catalogs are stored under |
| `ttlMs` | `60000` | Trust lifetime granted when the server omits `ttlMs` |
| `returnCap` | `40000` | Emitted-character budget; `40000` is the hard ceiling |
| `headers` | `{}` | Extra headers merged into every request |
| `requestTimeoutMs` | `30000` | Per-request timeout |
| `maxPages` | `20` | Bound on `tools/list` pages per catalog |

Load fails on a non-absolute or non-HTTP endpoint, an empty scope, or a
`returnCap` above `40000`.

## Wire contract

Every request is one `POST` carrying `MCP-Protocol-Version: 2026-07-28` and
`Mcp-Method`; a `tools/call` also carries `Mcp-Name` and an
`X-Audit-Tag: codemode.<stage>` (SEP-2243). `tools/list` names no tool, so it
carries neither `Mcp-Name` nor an audit tag.

| Requirement | Implementation |
|---|---|
| SEP-2243 headers | `mcpHeaders()` in `src/protocol.ts` |
| SEP-2549 catalog sync | `CatalogSync` in `src/catalog.ts` — honors `ttlMs` and `cacheScope`, and fails closed (`E_CATALOG_STALE`) instead of serving an expired catalog |
| SEP-2322 MRTR | `MrtrCoordinator` in `src/mrtr.ts` — an `input_required` result becomes a `paused` state with a `seq` and `resumeId` |
| Return cap | `applyReturnCap` in `src/handles.ts` — payloads above 40,000 characters move host-side behind `hdl_<10 hex>` |
| Injection sanitizer | `sanitizeTool` in `src/sanitize.ts` — strips control/ANSI sequences, chat-template tokens, instruction-carrying tags, and instruction phrases |
| 3-tier router | `route` in `src/router.ts` — `tool_count <= 16` single call → `direct_tool_call`; `> 16` single → `tool_search_only`; chains/fan-outs → `code_mode` |

## Model Experience

Two tool definitions replace the far side's whole catalog, so the tool list
stays a few hundred tokens regardless of how many tools the server exposes.
`mcp_search` returns `tool_count` plus one line per tool (name and a
description of at most 160 characters), which is the only place catalog text
reaches the model. `mcp_execute` returns the tool result verbatim up to 40,000
characters; past that it returns a preview with an `hdl_` handle and a longer
result therefore costs one extra turn instead of a context blowup. An
`input_required` result returns `paused` with a resume id and executes nothing,
so an approval costs no tool body.

## Known Limitations and Deferred Work

- Paused calls are held in process; a host restart loses pending `resumeId`s
  (durable replay belongs to `dsh-plugin-hyperpipe-replay`).
- `mcp_execute` runs a structured `{ tool, arguments }` batch; free-form Python
  code mode belongs to the sandbox plugin.
- No real-composition test boots this plugin through the Loader yet; the
  suites drive `apply` with a registry stub and a stubbed HTTP layer.
