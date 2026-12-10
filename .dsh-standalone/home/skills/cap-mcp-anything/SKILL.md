---
name: cap-mcp-anything
description: 'Trigger: "mcp anything", "generate an mcp server", "grade this mcp server". Generate a new MCP server from a spec/codebase, analyse a codebase''s tool surface, or grade a server''s tool quality. Skip when: Using an existing MCP server; building a DSH plugin (use dsh-doc).'
---

# mcp-anything — mcp-building

Generate a new MCP server from a spec/codebase, analyse a codebase's tool surface, or grade a server's tool quality.

## Order of operations

1. `mcp_analyze` — map the source's tool surface
2. `mcp_generate` — generate a server (or mcp_quick for one shot)
3. `mcp_validate` — check the generated server against its contract
4. `mcp_eval` — grade tool quality

## Start here

| tool | what it does |
|---|---|
| `mcp_analyze` | Analyze a codebase or API spec for MCP tool surface (offline). |
| `mcp_generate` | Generate a new MCP server from a codebase or API spec (offline, no LLM). |
| `mcp_validate` | Validate a generated MCP server against its contract. |
| `mcp_eval` | Evaluate a running or on-disk MCP server's tool quality. |

## Gates

- Offline only (--no-llm) in this install.
- The CLI lives in super-anything/tools/anything-venv; reinstall it there with pip if the binary is missing.

## Rules

- Do not use this app when: Using an existing MCP server; building a DSH plugin (use dsh-doc).
- The five mcp_* wrappers run mcp-anything 0.3.1 from super-anything/tools/anything-venv (installed from PyPI, github.com/gabrielekarra/mcp-anything).
- Generation is offline (--no-llm) in this install.

## Wiring

- upstream `cli-bridge` — 5 tools, 5 unique names
- docs: `/home/celos/anything-suite/mcp-anything/README.md`
- discover: `codemode.search("mcp-anything")` -> `describe` -> `execute`
- overlaps: `anythingmcp` — same or overlapping tool names; choose by server prefix
