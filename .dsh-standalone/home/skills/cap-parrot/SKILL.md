---
name: cap-parrot
description: 'Trigger: "parrot", "run nmap", "use parrot tools", "parrot os tools", "run a pentest tool". Run any of the 5,333 installed Parrot OS binaries as if the app were Parrot itself: search the arsenal, read a binary''s help, then run it with an argv array. Skip when: When a typed app tool exists for the job (rea, craft-anything, webcrawl) because those return structured evidence; when the binary is not installed.'
---

# parrot — parrot-os-arsenal

Run any of the 5,333 installed Parrot OS binaries as if the app were Parrot itself: search the arsenal, read a binary's help, then run it with an argv array.

## Order of operations

1. `search` — find the binary by name or purpose
2. `info` — confirm path, tier and category
3. `help` — read its flags before guessing
4. `run` — pass name + args array; read stdout/stderr/exit_code

## Start here

| tool | what it does |
|---|---|
| `search` | Search all Parrot OS binaries by name, category, or purpose |
| `info` | Show one Parrot binary: absolute path, safety tier (local/network/destructive/gui), category, and description |
| `help` | Run a Parrot binary with --help and return the output (capped) |
| `run` | Run any Parrot OS binary with an argv array (never a shell string) |

## Gates

- Network tier must name a target; a target outside this host needs a verified engagement.
- Destructive and GUI classes are opt-in (PARROT_ENABLE_DESTRUCTIVE=1).
- No shell: argument arrays only.

## Rules

- Do not use this app when: When a typed app tool exists for the job (rea, craft-anything, webcrawl) because those return structured evidence; when the binary is not installed.
- 5,333 binaries: local 5,194, network 69, destructive 65, gui 5.
- run(name, argv) takes an argument array, never a shell string; the scope gate denies any target that is not this host or a verified engagement.
- Destructive and GUI classes are refused unless PARROT_ENABLE_DESTRUCTIVE=1.
- run accepts timeout_ms (default 100000, max 600000); help falls back from --help to -h, both bounded at 15s.
- Every run is hash-chained in codemode/parrot-audit.log.

## Wiring

- upstream `parrot` — 4 tools, 3 unique names
- docs: `/home/celos/.copilot/repos/parrot-ai/CODEMODE-CONVERSION.md`
- discover: `codemode.search("parrot")` -> `describe` -> `execute`
- overlaps: `binbridge`, `binary-anything`, `cli-bridge` — same or overlapping tool names; choose by server prefix
