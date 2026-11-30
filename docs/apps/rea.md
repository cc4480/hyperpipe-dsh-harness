<p align="center"><img src="../../brand/png/anything-mark-512.png" width="56" alt="Anything"></p>

# rea

**reverse-engineering** · 274 tools (157 unique) · skill `cap-rea`

**Trigger:** "rea", "reverse this binary", "reverse engineer this", "disassemble this", "understand this binary"

Understand how a binary, app, firmware image, or runtime behaviour works: disassembly, prototypes, call graphs, comparisons, tracing.

> Not for: Android-only APK work (use rea-android), document extraction (parse-anything), porting code (rust-anything), rebuilding an app (craft-anything).

## Start here

| tool | what it does |
|---|---|
| `binary_session` | Inspect current target, provider capabilities, analysis and server identity without starting analysis |
| `open_binary` | Open a validated local artifact or analysis database and bind its analysis provider |
| `binary_overview` | Summarize the bound document, complete provider-inventory procedure/string row counts, and segments when supported |
| `inspect_analysis_settings` | Inspect REA's editable runtime admission sizes, deadlines and worker heaps, their bounds, launch values and application points |

## Recipes

### Locate a function in a binary

1. `binary_session` to confirm the target and provider
1. `open_binary` with the path
1. `binary_overview` for counts, segments, entry points
1. `inspect_analysis_settings` and raise the deadline for large binaries
1. `search_*` / `list_*` to find the function, then `inspect_function`-family tools
1. `annotate_native_function` once you understand it

### Compare two builds

1. Bind each build with `open_binary` into its own session
1. `binary_overview` on both to confirm the same layout
1. `compare_*` tools to diff procedures and strings

## Rules

- 274 tools, the largest surface; search by family: inspect_*, list_*, compare_*, trace_*.
- Five submodules are uninitialised in the checkout, so the tools that need Ghidra/IDA/Frida may report their engine as unavailable.
- Edits change analysis metadata, never executable bytes.

## Gates

- Check the provider is available; uninitialised submodules disable Ghidra/IDA tools.

## Wiring

- server prefix: `rea.`
- docs: `/home/celos/anything-suite/rea/README.md`
- discover: `codemode.search("rea")` then `describe` then `execute`
- overlaps: `rea-android`

---

[![](https://img.shields.io/badge/powered_by-dsh-4D6BFE?style=flat-square&logo=deepseek&logoColor=white)](https://github.com/deepseek-ai/deepseek-harness)
