---
name: cap-understand-anything
description: 'Trigger: "understand this codebase", "knowledge graph", "explain this project", "onboard me". Query a codebase knowledge graph — this app''s own .ua/knowledge-graph.json by default, or any project via projectPath (status, search, explain, diff, onboard, dashboard). Skip when: Editing code or generating the semantic analysis: the MCP server is read-only. This app''s graph is rebuilt by the deterministic builder, not by an LLM.'
---

# Understand-Anything — code-understanding

Query a codebase knowledge graph — this app's own .ua/knowledge-graph.json by default, or any project via projectPath (status, search, explain, diff, onboard, dashboard).

## Order of operations

1. `understand_status` — confirm the graph exists and is fresh
2. `understand_search` — find the components relevant to the question
3. `understand_explain` — deep-dive one file or file:function
4. `understand_onboard` — read the guided tour for a new project

## Start here

| tool | what it does |
|---|---|
| `understand_status` | Check whether a knowledge graph exists for a project, show its metadata (name, description, languages, frameworks, analyzed commit), node/edge counts, and wheth |
| `understand_search` | Search the project's knowledge graph for components relevant to a query (names, summaries, tags), expanded to 1-hop neighbours with layers and relationships |
| `understand_explain` | Deep-dive on one component: a file path ('src/auth.ts') or a specific function ('src/auth.ts:login') |
| `understand_onboard` | Generate a standalone markdown onboarding guide from the knowledge graph: project overview, architectural layers, key concepts, guided tour, file map, and compl |

## Gates

- Read-only: never invent graph contents; if status reports no graph, say so and offer the rebuild.
- Pass projectPath when the target is not this app; the default is the server cwd (app root).

## Rules

- Do not use this app when: Editing code or generating the semantic analysis: the MCP server is read-only. This app's graph is rebuilt by the deterministic builder, not by an LLM.
- 6 read-only MCP tools; the default project is this app, whose graph lives at .ua/knowledge-graph.json.
- Rebuild the app graph with cli-bridge.understand_build_graph, or node .mcp-cli-bridge/understand/build-graph.mjs.
- The builder is deterministic (tree-sitter structure + doc heuristics) and spends no LLM tokens; re-run it after code changes.
- Pass projectPath to query any other project; a project without .ua/knowledge-graph.json returns a clean isError.
- Engine built from the capability clone with pnpm 10.6.2 via corepack (~687 MB node_modules).

## Wiring

- upstream `understand-anything` — 6 tools, 6 unique names
- docs: `/home/celos/super-anything/.dsh-standalone/home/capabilities/understand-anything/understand-anything-plugin/packages/mcp/README.md`
- discover: `codemode.search("Understand-Anything")` -> `describe` -> `execute`
