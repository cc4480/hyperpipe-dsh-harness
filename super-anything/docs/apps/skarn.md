<p align="center"><img src="../../brand/png/anything-mark-512.png" width="56" alt="Anything"></p>

# skarn

**tool-discovery** · 3 tools (2 unique) · skill `cap-skarn`

**Trigger:** "skarn", "find a tool by name", "read tool schema"

Look up a namespaced tool by name and read its schema before writing an execute script.

> Not for: Browsing all tools (codemode.search); running a tool (execute).

## Start here

| tool | what it does |
|---|---|
| `search` | Search the connected MCP servers for tools relevant to a task |
| `read_tool_docs` | Get the full JSON Schema and server for a namespaced tool (e.g |
| `execute` | Run a sandboxed JavaScript/TypeScript orchestration script |

## Rules

- 3 tools; complements codemode search/describe rather than replacing them.

## Gates

- Names are namespaced; do not guess them.

## Wiring

- server prefix: `skarn.`
- docs: `/home/celos/super-anything/.dsh-standalone/home/capabilities/skarn/README.md`
- discover: `codemode.search("skarn")` then `describe` then `execute`

---

[![](https://img.shields.io/badge/powered_by-dsh-4D6BFE?style=flat-square&logo=deepseek&logoColor=white)](https://github.com/deepseek-ai/deepseek-harness)
