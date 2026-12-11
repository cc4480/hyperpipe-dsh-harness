<p align="center"><img src="../../brand/png/anything-mark-512.png" width="56" alt="Anything"></p>

# binary-anything

**binary-execution** · 4 tools (3 unique) · skill `cap-binary-anything`

**Trigger:** "binary anything", "run this binary", "use the cli directly", "codemode binary"

Run any whitelisted executable or app CLI through one list/help/run surface, without attaching the app's MCP server.

> Not for: When you need typed per-tool schemas, approvals and structured results (use the app's native upstream, e.g. rea.*, craft-anything.*); when a purpose-built wrapper already exists.

## Start here

| tool | what it does |
|---|---|
| `binary_list` | List every whitelisted binary: name, description, tags |
| `binary_help` | Run the binary's help argv and return its output (capped) |
| `binary_run` | Run a whitelisted binary with an argument array (no shell) |
| `binary_info` | Show one binary's manifest entry: command, description, tags, help argv. |

## Rules

- 22 entries: 17 system binaries plus 5 app CLIs (craft-anything, rust-anything, parse-anything, rea, rea-android).
- Arguments are arrays, never shell strings; each stream is capped at 12k chars and every run is timeout-bounded.
- This is the code-mode alternative to whole-app MCP servers: four tools instead of hundreds, and the binary's own --help is the documentation.
- binbridge stays: it is the stable built-in over 17 binaries; binary-anything is the app-owned, extensible surface. Both remain.

## Gates

- Whitelist only - unknown names are refused with the known list.
- No shell: pass an argument array, never a command string.
- Verify the exit code before trusting stdout.

## Wiring

- server prefix: `binary-anything.`
- docs: `/home/celos/super-anything/repos/binary-anything/README.md`
- discover: `codemode.search("binary-anything")` then `describe` then `execute`
- overlaps: `binbridge`, `rea`, `craft-anything`, `rust-anything`, `parse-anything`

---

[![](https://img.shields.io/badge/powered_by-dsh-4D6BFE?style=flat-square&logo=deepseek&logoColor=white)](https://github.com/deepseek-ai/deepseek-harness)
