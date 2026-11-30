<p align="center"><img src="../../brand/png/anything-mark-512.png" width="56" alt="Anything"></p>

# craft-anything

**clean-room-rebuild** · 30 tools (30 unique) · skill `cap-craft-anything`

**Trigger:** "craft anything", "rebuild this app", "clean-room this", "figure out how this works and rebuild it"

Study an app, game, file or device with real inspection tools, record evidence/unknowns/hypotheses, then plan and rebuild it.

> Not for: You only need to read or convert a file (parse-anything), reverse-engineer for understanding rather than rebuild (rea), or port to Rust (rust-anything).

## Start here

| tool | what it does |
|---|---|
| `core_targets_list` | Every open target with its id, kind and sha256. |
| `core_target_open` | see tool description |
| `list_toolsets` | List the groups of tools (native code, Android, web, Electron, runtime…) with how many tools each has and whether it is enabled in this connection. |
| `enable_toolset` | Add a group of tools to this connection's tool list (the list then changes) |
| `core_session_show` | What's open, which target is active, Clean room or Deep mode, evidence and unknown counts, version. |

## Recipes

### Triage an unknown file

1. `core_target_open` with the path
1. `core_brief_write` — the question and what done means
1. `core_plan_update` — numbered plan
1. `list_toolsets` then `enable_toolset` for the domain you need
1. `core_evidence_show` as you inspect; `core_unknown_add` for every gap
1. `core_finding_record` once an answer has evidence

## Rules

- The MCP server exposes only Essentials + enabled toolsets (30 tools). The CLI lists 331; call list_toolsets then enable_toolset to unlock more.
- Workflow is evidence -> unknowns -> hypotheses -> findings -> report; core_person_ask / core_action_approve post questions to the Craft app.
- Five CLI wrappers (craft_*) duplicate part of the MCP surface; prefer the MCP tools.

## Gates

- A finding without an evidence id is rejected.
- Verify unknowns before calling them resolved.
- Write the handoff at the end of every turn.

## Wiring

- server prefix: `craft-anything.`
- docs: `/home/celos/anything-suite/craft-anything/README.md`
- discover: `codemode.search("craft-anything")` then `describe` then `execute`

---

[![](https://img.shields.io/badge/powered_by-dsh-4D6BFE?style=flat-square&logo=deepseek&logoColor=white)](https://github.com/deepseek-ai/deepseek-harness)
