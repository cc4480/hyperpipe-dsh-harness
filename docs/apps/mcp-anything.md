<p align="center"><img src="../../brand/png/anything-mark-512.png" width="56" alt="Anything"></p>

# mcp-anything

**mcp-building** · 5 tools (5 unique) · skill `cap-mcp-anything`

**Trigger:** "mcp anything", "generate an mcp server", "grade this mcp server"

Generate a new MCP server from a spec/codebase, analyse a codebase's tool surface, or grade a server's tool quality.

> Not for: Using an existing MCP server; building a DSH plugin (use dsh-doc).

## Start here

| tool | what it does |
|---|---|
| `mcp_analyze` | Analyze a codebase or API spec for MCP tool surface (offline). |
| `mcp_generate` | Generate a new MCP server from a codebase or API spec (offline, no LLM). |
| `mcp_validate` | Validate a generated MCP server against its contract. |
| `mcp_eval` | Evaluate a running or on-disk MCP server's tool quality. |

## Rules

- The five mcp_* wrappers run mcp-anything 0.3.1 from super-anything/tools/anything-venv (installed from PyPI, github.com/gabrielekarra/mcp-anything).
- Generation is offline (--no-llm) in this install.

## Gates

- Offline only (--no-llm) in this install.
- The CLI lives in super-anything/tools/anything-venv; reinstall it there with pip if the binary is missing.

## Wiring

- server prefix: `mcp-anything.`
- docs: `/home/celos/anything-suite/mcp-anything/README.md`
- discover: `codemode.search("mcp-anything")` then `describe` then `execute`
- overlaps: `anythingmcp`

---

[![](https://img.shields.io/badge/powered_by-dsh-4D6BFE?style=flat-square&logo=deepseek&logoColor=white)](https://github.com/deepseek-ai/deepseek-harness)
