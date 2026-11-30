---
name: cap-rea
description: 'Trigger: "rea", "reverse this binary", "reverse engineer this", "disassemble this", "understand this binary". Understand how a binary, app, firmware image, or runtime behaviour works: disassembly, prototypes, call graphs, comparisons, tracing. Skip when: Android-only APK work (use rea-android), document extraction (parse-anything), porting code (rust-anything), rebuilding an app (craft-anything).'
---

# rea — reverse-engineering

Understand how a binary, app, firmware image, or runtime behaviour works: disassembly, prototypes, call graphs, comparisons, tracing.

## Order of operations

1. `binary_session` — confirm target/provider state before analysis
2. `open_binary` — bind the artifact and provider
3. `binary_overview` — counts, segments, entry points
4. `inspect_analysis_settings` — raise timeouts for large binaries
5. `inspect_binary_layout` — sections/segments and address mapping
6. targeted inspection: inspect_* / list_* / compare_* / trace_* by question
7. `annotate_native_function` — rename/prototype once you understand a function
8. `close_binary` — close; optional snapshot path

## Start here

| tool | what it does |
|---|---|
| `binary_session` | Inspect current target, provider capabilities, analysis and server identity without starting analysis |
| `open_binary` | Open a validated local artifact or analysis database and bind its analysis provider |
| `binary_overview` | Summarize the bound document, complete provider-inventory procedure/string row counts, and segments when supported |
| `inspect_analysis_settings` | Inspect REA's editable runtime admission sizes, deadlines and worker heaps, their bounds, launch values and application points |

## Gates

- Edits change analysis metadata, never executable bytes.
- Check the provider is available; uninitialised submodules disable Ghidra/IDA tools.

## Rules

- Do not use this app when: Android-only APK work (use rea-android), document extraction (parse-anything), porting code (rust-anything), rebuilding an app (craft-anything).
- 274 tools, the largest surface; search by family: inspect_*, list_*, compare_*, trace_*.
- Five submodules are uninitialised in the checkout, so the tools that need Ghidra/IDA/Frida may report their engine as unavailable.
- Edits change analysis metadata, never executable bytes.

## Wiring

- upstream `rea` — 274 tools, 157 unique names
- docs: `/home/celos/anything-suite/rea/README.md`
- discover: `codemode.search("rea")` -> `describe` -> `execute`
- overlaps: `rea-android` — same or overlapping tool names; choose by server prefix
