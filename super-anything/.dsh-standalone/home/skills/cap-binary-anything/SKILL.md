---
name: cap-binary-anything
description: 'Trigger: "binary anything", "run this binary", "use the cli directly", "codemode binary". Run any whitelisted executable or app CLI through one list/help/run surface, without attaching the app''s MCP server. Skip when: When you need typed per-tool schemas, approvals and structured results (use the app''s native upstream, e.g. rea.*, craft-anything.*); when a purpose-built wrapper already exists.'
---

# binary-anything — binary-execution

Run any whitelisted executable or app CLI through one list/help/run surface, without attaching the app's MCP server.

## Order of operations

1. `binary_list` — find the binary (filter by tag/query)
2. `binary_help` — read its flags before guessing
3. `binary_run` — pass name + args array (+ optional stdin/cwd/timeout)
4. check exit/stdout/stderr in the result; truncated=true means raise BINARY_ANYTHING_MAX_OUTPUT or narrow the command

## Start here

| tool | what it does |
|---|---|
| `binary_list` | List every whitelisted binary: name, description, tags |
| `binary_help` | Run the binary's help argv and return its output (capped) |
| `binary_run` | Run a whitelisted binary with an argument array (no shell) |
| `binary_info` | Show one binary's manifest entry: command, description, tags, help argv. |

## Gates

- Whitelist only - unknown names are refused with the known list.
- No shell: pass an argument array, never a command string.
- Verify the exit code before trusting stdout.

## Rules

- Do not use this app when: When you need typed per-tool schemas, approvals and structured results (use the app's native upstream, e.g. rea.*, craft-anything.*); when a purpose-built wrapper already exists.
- 22 entries: 17 system binaries plus 5 app CLIs (craft-anything, rust-anything, parse-anything, rea, rea-android).
- Arguments are arrays, never shell strings; each stream is capped at 12k chars and every run is timeout-bounded.
- This is the code-mode alternative to whole-app MCP servers: four tools instead of hundreds, and the binary's own --help is the documentation.
- binbridge stays: it is the stable built-in over 17 binaries; binary-anything is the app-owned, extensible surface. Both remain.

## Wiring

- upstream `binary-anything` — 4 tools, 3 unique names
- docs: `/home/celos/super-anything/repos/binary-anything/README.md`
- discover: `codemode.search("binary-anything")` -> `describe` -> `execute`
- overlaps: `binbridge`, `rea`, `craft-anything`, `rust-anything`, `parse-anything` — same or overlapping tool names; choose by server prefix
