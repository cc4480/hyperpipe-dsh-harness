<p align="center"><img src="../../brand/png/anything-mark-512.png" width="56" alt="Anything"></p>

# Understand-Anything

**code-understanding** · 6 tools (6 unique) · skill `cap-understand-anything`

Serve an existing codebase knowledge graph (status, search, explain, diff, onboard, dashboard).

> Not for: Generating the graph itself (that is an LLM ingestion pipeline, not the MCP server).

## Start here

| tool | what it does |
|---|---|
| `understand_status` | Check whether a knowledge graph exists for a project, show its metadata (name, description, languages, frameworks, analyzed commit), node/edge counts, and wheth |
| `understand_search` | Search the project's knowledge graph for components relevant to a query (names, summaries, tags), expanded to 1-hop neighbours with layers and relationships |
| `understand_explain` | Deep-dive on one component: a file path ('src/auth.ts') or a specific function ('src/auth.ts:login') |

## Rules

- 6 MCP tools; reads an existing .ua/knowledge-graph.json.
- Does not generate graphs: without one every call returns a clean isError.
- Built here: pnpm 10.6.2 via corepack, ~687 MB node_modules.

## Wiring

- server prefix: `Understand-Anything.`
- docs: `/home/celos/anything-suite/Understand-Anything/understand-anything-plugin/packages/mcp/README.md`
- discover: `codemode.search("Understand-Anything")` then `describe` then `execute`

---

[![](https://img.shields.io/badge/powered_by-dsh-4D6BFE?style=flat-square&logo=deepseek&logoColor=white)](https://github.com/deepseek-ai/deepseek-harness)
