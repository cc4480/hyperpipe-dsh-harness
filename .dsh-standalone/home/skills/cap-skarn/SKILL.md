---
name: cap-skarn
description: 'Trigger: "skarn", "find a tool by name", "read tool schema". Look up a namespaced tool by name and read its schema before writing an execute script. Skip when: Browsing all tools (codemode.search); running a tool (execute).'
---

# skarn — tool-discovery

Look up a namespaced tool by name and read its schema before writing an execute script.

## Order of operations

1. `search` — find the namespaced tool
2. `read_tool_docs` — read its full schema
3. `execute` — run it

## Start here

| tool | what it does |
|---|---|
| `search` | Search the connected MCP servers for tools relevant to a task |
| `read_tool_docs` | Get the full JSON Schema and server for a namespaced tool (e.g |
| `execute` | Run a sandboxed JavaScript/TypeScript orchestration script |

## Gates

- Names are namespaced; do not guess them.

## Rules

- Do not use this app when: Browsing all tools (codemode.search); running a tool (execute).
- 3 tools; complements codemode search/describe rather than replacing them.

## Wiring

- upstream `skarn` — 3 tools, 2 unique names
- docs: `/home/celos/super-anything/.dsh-standalone/home/capabilities/skarn/README.md`
- discover: `codemode.search("skarn")` -> `describe` -> `execute`
