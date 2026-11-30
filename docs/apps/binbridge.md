<p align="center"><img src="../../brand/png/anything-mark-512.png" width="56" alt="Anything"></p>

# binbridge

**binary-execution** · 3 tools (2 unique) · skill `cap-binbridge`

**Trigger:** "binbridge", "run nmap", "run jadx", "run one of the whitelisted binaries"

Run one of the 17 whitelisted local binaries (nmap, nuclei, jadx, ffmpeg, sqlmap, ...) when no purpose-built wrapper exists.

> Not for: A typed wrapper already exists (scan_*, jadx_decompile, media_probe, ...); prefer it.

## Start here

| tool | what it does |
|---|---|
| `list_binaries` | List the local executables available through this bridge, with a one-line purpose each. |
| `binary_help` | Run the binary's help argv and return its output (capped) |
| `run_binary` | Run a whitelisted local binary with an argument array (no shell) |

## Rules

- No shell: argument arrays only, non-whitelisted binaries are refused.
- Read a binary's help via binary_help before guessing flags.

## Gates

- No shell; argument arrays only.
- Prefer a purpose-built wrapper if one exists.

## Wiring

- server prefix: `binbridge.`
- docs: `/home/celos/super-anything/.mcp-cli-bridge/codemode/binaries.json`
- discover: `codemode.search("binbridge")` then `describe` then `execute`

---

[![](https://img.shields.io/badge/powered_by-dsh-4D6BFE?style=flat-square&logo=deepseek&logoColor=white)](https://github.com/deepseek-ai/deepseek-harness)
