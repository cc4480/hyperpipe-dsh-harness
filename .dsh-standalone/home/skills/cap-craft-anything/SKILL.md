---
name: cap-craft-anything
description: 'Trigger: "craft anything", "rebuild this app", "clean-room this", "figure out how this works and rebuild it". Study an app, game, file or device with real inspection tools, record evidence/unknowns/hypotheses, then plan and rebuild it. Skip when: You only need to read or convert a file (parse-anything), reverse-engineer for understanding rather than rebuild (rea), or port to Rust (rust-anything).'
---

# craft-anything — clean-room-rebuild

Study an app, game, file or device with real inspection tools, record evidence/unknowns/hypotheses, then plan and rebuild it.

## Order of operations

1. `core_target_open` — open the artifact under investigation
2. `core_brief_write` — state the question and what done means
3. `core_plan_update` — write the numbered plan
4. `list_toolsets` — see which tool groups exist; enable_toolset to unlock a domain
5. `core_evidence_show` — collect evidence; core_unknown_add for gaps
6. `core_hypothesis_record` — record a testable claim with its prediction
7. `core_finding_record` — settle an answer (needs evidence ids)
8. `rebuild_check` — test the rebuild against the original
9. `core_report_write` — produce the report
10. `core_handoff_write` — leave the handoff note

## Start here

| tool | what it does |
|---|---|
| `core_targets_list` | Every open target with its id, kind and sha256. |
| `core_target_open` | see tool description |
| `list_toolsets` | List the groups of tools (native code, Android, web, Electron, runtime…) with how many tools each has and whether it is enabled in this connection. |
| `enable_toolset` | Add a group of tools to this connection's tool list (the list then changes) |
| `core_session_show` | What's open, which target is active, Clean room or Deep mode, evidence and unknown counts, version. |

## Gates

- A finding without an evidence id is rejected.
- Verify unknowns before calling them resolved.
- Write the handoff at the end of every turn.

## Rules

- Do not use this app when: You only need to read or convert a file (parse-anything), reverse-engineer for understanding rather than rebuild (rea), or port to Rust (rust-anything).
- The MCP server exposes only Essentials + enabled toolsets (30 tools). The CLI lists 331; call list_toolsets then enable_toolset to unlock more.
- Workflow is evidence -> unknowns -> hypotheses -> findings -> report; core_person_ask / core_action_approve post questions to the Craft app.
- Five CLI wrappers (craft_*) duplicate part of the MCP surface; prefer the MCP tools.

## Wiring

- upstream `craft-anything` — 30 tools, 30 unique names
- docs: `/home/celos/anything-suite/craft-anything/README.md`
- discover: `codemode.search("craft-anything")` -> `describe` -> `execute`
