---
name: cap-binbridge
description: 'Trigger: "binbridge", "run nmap", "run jadx", "run one of the whitelisted binaries". Run one of the 17 whitelisted local binaries (nmap, nuclei, jadx, ffmpeg, sqlmap, ...) when no purpose-built wrapper exists. Skip when: A typed wrapper already exists (scan_*, jadx_decompile, media_probe, ...); prefer it.'
---

# binbridge — binary-execution

Run one of the 17 whitelisted local binaries (nmap, nuclei, jadx, ffmpeg, sqlmap, ...) when no purpose-built wrapper exists.

## Order of operations

1. `list_binaries` — confirm the binary is whitelisted
2. `binary_help` — read its flags before guessing
3. `run_binary` — pass name + args array

## Start here

| tool | what it does |
|---|---|
| `list_binaries` | List the local executables available through this bridge, with a one-line purpose each. |
| `binary_help` | Run the binary's help argv and return its output (capped) |
| `run_binary` | Run a whitelisted local binary with an argument array (no shell) |

## Gates

- No shell; argument arrays only.
- Prefer a purpose-built wrapper if one exists.

## Rules

- Do not use this app when: A typed wrapper already exists (scan_*, jadx_decompile, media_probe, ...); prefer it.
- No shell: argument arrays only, non-whitelisted binaries are refused.
- Read a binary's help via binary_help before guessing flags.

## Wiring

- upstream `binbridge` — 3 tools, 2 unique names
- docs: `/home/celos/super-anything/.mcp-cli-bridge/codemode/binaries.json`
- discover: `codemode.search("binbridge")` -> `describe` -> `execute`
