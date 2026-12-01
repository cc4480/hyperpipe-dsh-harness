---
name: cap-routing
description: 'Pick the right capability for a request. Maps user phrases ("rust anything", "rea", "craft", "parse this pdf", "search the web", "control my desktop") to the cap-* skill and the first tool to call. Load when the user names an app or when the right capability is unclear.'
---

# Capability routing

| user says | app | skill | start with |
|---|---|---|---|
| "rea", "reverse this binary", "reverse engineer this", "disassemble this", "understand this binary" | rea | `cap-rea` | `binary_session` |
| "rea android", "reverse this apk", "analyze this android app" | rea-android | `cap-rea-android` | `inspect_android_package` |
| "craft anything", "rebuild this app", "clean-room this", "figure out how this works and rebuild it" | craft-anything | `cap-craft-anything` | `core_targets_list` |
| "rust anything", "port this to rust", "migrate this to rust", "rust-ify" | rust-anything | `cap-rust-anything` | `analyze` |
| "webcrawl", "search the web", "read this page", "crawl this site" | webcrawl-anything | `cap-webcrawl-anything` | `web_search` |
| "api anything", "call this site's api", "learn this site's api" | api-anything | `cap-api-anything` | `list_sites` |
| "parse anything", "extract text from this pdf", "read this document" | parse-anything | `cap-parse-anything` | `parse_document` |
| "mcp anything", "generate an mcp server", "grade this mcp server" | mcp-anything | `cap-mcp-anything` | `mcp_analyze` |
| "cli anything", "install a cli harness", "blender cli" | CLI-Anything | `cap-cli-anything` | `cli_hub_list` |
| "alterego", "control my desktop", "click on screen", "what's on my screen" | alterego | `cap-alterego` | `desktop_state` |
| "binbridge", "run nmap", "run jadx", "run one of the whitelisted binaries" | binbridge | `cap-binbridge` | `list_binaries` |
| "skarn", "find a tool by name", "read tool schema" | skarn | `cap-skarn` | `search` |
| "superagent", "orchestrator status", "steer the loop" | superagent | `cap-superagent` | `orchestrator_read` |
| "understand this codebase", "knowledge graph", "explain this project", "onboard me" | Understand-Anything | `cap-understand-anything` | `understand_status` |
| "binary anything", "run this binary", "use the cli directly", "codemode binary" | binary-anything | `cap-binary-anything` | `binary_list` |
| "parrot", "run nmap", "use parrot tools", "parrot os tools", "run a pentest tool" | parrot | `cap-parrot` | `search` |
| "autonomy", "run the loop", "queue this and let it run", "work autonomously" | autonomy-anything | `cap-autonomy-anything` | `autonomy_status` |

If no row matches, search instead of guessing: `codemode.search("<keywords>")`,
then `describe` the tool and `execute` it. Load the matching cap-* skill before
calling anything in that app.
