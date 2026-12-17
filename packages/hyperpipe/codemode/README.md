---
description: "HyperPipe code-mode bridge to one MCP 2026-07-28 endpoint: a two-tool model surface over SEP-2243 headers, SEP-2549 catalog caching, SEP-2322 pauses, a 40,000-character return cap, and injection sanitizing, for users and maintainers of the bridge."
kind: "package-reference"
---

# @deepseek-ai/dsh-hyperpipe-codemode

English | [中文](README.zh.md)

## Summary

`dsh-hyperpipe-codemode` bridges the model to one MCP `2026-07-28` endpoint through two tools: `mcp_search` lists the far side's catalog as one short line per tool, and `mcp_execute` runs a structured `{ tool, arguments }` batch. The plugin carries SEP-2243 headers, fail-closed SEP-2549 catalog caching, SEP-2322 `input_required` pauses, a 40,000-character return cap with opaque `hdl_` handles, injection sanitizing, and a three-tier router. The far side can expose any number of tools while the model always sees two definitions.

## Table of Contents

- [Use this package](#use-this-package)
- [Understand the implementation](#understand-the-implementation)
- [Further Exploration](#further-exploration)
- [Model Experience](#model-experience)
- [Known Limitations and Deferred Work](#known-limitations-and-deferred-work)
- [Dev Note](#dev-note)

-----

<a id="use-this-package"></a>
## Use this package

HyperPipe's code-mode bridge to an MCP `2026-07-28` endpoint. The model sees two tools (`mcp_search`, `mcp_execute`) no matter how many tools the far side exposes; the plugin carries the protocol contract underneath them.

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

Load fails on a non-absolute or non-HTTP endpoint, an empty scope, or a `returnCap` above `40000`.

-----

<a id="understand-the-implementation"></a>
## Understand the implementation

<details>
<summary>Implementation internals — click to expand</summary>

### Wire contract

Every request is one `POST` carrying `MCP-Protocol-Version: 2026-07-28` and `Mcp-Method`; a `tools/call` also carries `Mcp-Name` and an `X-Audit-Tag: codemode.<stage>` (SEP-2243). `tools/list` names no tool, so it carries neither `Mcp-Name` nor an audit tag.

| Requirement | Implementation |
|---|---|
| SEP-2243 headers | `mcpHeaders()` in `src/protocol.ts` |
| SEP-2549 catalog sync | `CatalogSync` in `src/catalog.ts` — honors `ttlMs` and `cacheScope`, and fails closed (`E_CATALOG_STALE`) instead of serving an expired catalog |
| SEP-2322 MRTR | `MrtrCoordinator` in `src/mrtr.ts` — an `input_required` result becomes a `paused` state with a `seq` and `resumeId` |
| Return cap | `applyReturnCap` in `src/handles.ts` — payloads above 40,000 characters move host-side behind `hdl_<10 hex>` |
| Injection sanitizer | `sanitizeTool` in `src/sanitize.ts` — strips control/ANSI sequences, chat-template tokens, instruction-carrying tags, and instruction phrases |
| 3-tier router | `route` in `src/router.ts` — `tool_count <= 16` single call → `direct_tool_call`; `> 16` single → `tool_search_only`; chains/fan-outs → `code_mode` |

</details>

-----

<a id="further-exploration"></a>
## Further Exploration

- [HyperPipe subsystem](../../../docs/subsystems/hyperpipe.md) — the generated Cordis surface for the HyperPipe extensions.
- [hyperpipe-sandbox](../sandbox/README.md) — the confined Python worker pool that hosts free-form code mode.
- [HyperPipe failure taxonomy](../../../docs/hyperpipe-failure-taxonomy.md) — the refusal, abort, and pause codes hosts classify.

-----

<a id="model-experience"></a>
## Model Experience

### MCP catalog search

#### What the model sees

`mcp_search` returns `tool_count` plus one line per tool, giving the tool name and a description of at most 160 characters. This is the only place catalog text reaches the model, and `sanitizeTool` strips control sequences, chat-template tokens, and instruction-carrying content before it does.

#### Token effect

Two tool definitions replace the far side's whole catalog, so the tool list stays a few hundred tokens regardless of how many tools the server exposes; each `mcp_search` result costs one line per returned tool, capped at 160 description characters.

#### KV Cache effect

The two tool definitions are prefix-stable while registration is unchanged; catalog text enters only through appended tool results, so later turns reuse the earlier prefix.

### MCP tool execution

#### What the model sees

`mcp_execute` runs a structured `{ tool, arguments }` batch and returns the tool result verbatim up to 40,000 characters. Above that, `applyReturnCap` moves the payload host-side behind an `hdl_<10 hex>` handle and returns a preview, so a long result costs one extra turn instead of a context blowup.

#### Token effect

Each call returns up to 40,000 characters verbatim; longer payloads return only a preview plus an `hdl_` handle whose retrieval costs one additional tool round, and the returned text is resent until compaction.

#### KV Cache effect

Execution results append after the reusable request prefix; nothing earlier in the conversation changes.

### Paused input requests

#### What the model sees

An `input_required` result becomes a `paused` state with a `seq` and `resumeId` through `MrtrCoordinator`, and the bridge executes nothing further for that call.

#### Token effect

A paused call produces no tool result body of its own, so it adds no tokens until a host resumes it or reports the pending input request.

#### KV Cache effect

The pause appends only its own result frame after the prefix, so earlier cached entries stay valid.

## Known Limitations and Deferred Work

<a id="known-limitations-and-deferred-work"></a>

- Paused calls are held in process; a host restart loses pending `resumeId`s (durable replay belongs to `dsh-plugin-hyperpipe-replay`).
- `mcp_execute` runs a structured `{ tool, arguments }` batch; free-form Python code mode belongs to the sandbox plugin.
- No real-composition test boots this plugin through the Loader yet; the suites drive `apply` with a registry stub and a stubbed HTTP layer.

-----

<a id="dev-note"></a>
### Dev Note

<details>
<summary>Working context for maintainers — click to expand</summary>

Each layer has its own suite under `tests/`: protocol headers, catalog caching, MRTR pauses, return handles, the router, the sanitizer, the gate, the HTTP transport, and the plugin entry that drives `apply` with a registry stub and a stubbed HTTP layer.

```sh
PATH=/home/celos/.nvm/versions/node/v24.22.3/bin:$PATH ./node_modules/.bin/vitest run packages/hyperpipe/codemode
```

</details>
