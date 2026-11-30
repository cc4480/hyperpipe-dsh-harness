<p align="center"><img src="../../brand/png/anything-mark-512.png" width="56" alt="Anything"></p>

# Understand-Anything

**code-understanding** · 6 tools (6 unique) · skill `cap-understand-anything`

**Trigger:** "understand this codebase", "knowledge graph", "explain this project", "onboard me"

Query a codebase knowledge graph — this app's own .ua/knowledge-graph.json by default, or any project via projectPath (status, search, explain, diff, onboard, dashboard).

> Not for: Editing code or generating the semantic analysis: the MCP server is read-only. This app's graph is rebuilt by the deterministic builder, not by an LLM.

## Start here

| tool | what it does |
|---|---|
| `understand_status` | Check whether a knowledge graph exists for a project, show its metadata (name, description, languages, frameworks, analyzed commit), node/edge counts, and wheth |
| `understand_search` | Search the project's knowledge graph for components relevant to a query (names, summaries, tags), expanded to 1-hop neighbours with layers and relationships |
| `understand_explain` | Deep-dive on one component: a file path ('src/auth.ts') or a specific function ('src/auth.ts:login') |
| `understand_onboard` | Generate a standalone markdown onboarding guide from the knowledge graph: project overview, architectural layers, key concepts, guided tour, file map, and compl |

## Recipes

### Ask this app about itself

1. `understand_status` with no arguments — the upstream cwd is the app root, so it reads `.ua/knowledge-graph.json`
1. `understand_search` with a question, e.g. "how does code mode execute a tool"
1. `understand_explain` with a path (`file.mjs`) or `file.mjs:function` for a deep dive
1. `understand_onboard` for the guided tour, `understand_dashboard` for the visual graph

### Refresh the graph after code changes

1. `cli-bridge.understand_build_graph` rebuilds `.ua/knowledge-graph.json` deterministically (tree-sitter + doc heuristics, no LLM tokens)
1. `understand_status` confirms the new node and edge counts

### Query a different project

1. Generate its graph with the Understand-Anything `/understand` pipeline (or copy an existing `.ua/`)
1. Pass `projectPath: "/abs/path/to/project"` to every understand_* call

## Rules

- 6 read-only MCP tools; the default project is this app, whose graph lives at .ua/knowledge-graph.json.
- Rebuild the app graph with cli-bridge.understand_build_graph, or node .mcp-cli-bridge/understand/build-graph.mjs.
- The builder is deterministic (tree-sitter structure + doc heuristics) and spends no LLM tokens; re-run it after code changes.
- Pass projectPath to query any other project; a project without .ua/knowledge-graph.json returns a clean isError.
- Engine built from the capability clone with pnpm 10.6.2 via corepack (~687 MB node_modules).

## Gates

- Read-only: never invent graph contents; if status reports no graph, say so and offer the rebuild.
- Pass projectPath when the target is not this app; the default is the server cwd (app root).

## Wiring

- server prefix: `Understand-Anything.`
- docs: `/home/celos/super-anything/.dsh-standalone/home/capabilities/understand-anything/understand-anything-plugin/packages/mcp/README.md`
- discover: `codemode.search("Understand-Anything")` then `describe` then `execute`

---

[![](https://img.shields.io/badge/powered_by-dsh-4D6BFE?style=flat-square&logo=deepseek&logoColor=white)](https://github.com/deepseek-ai/deepseek-harness)
