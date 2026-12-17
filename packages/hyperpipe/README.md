---
description: "The hyperpipe package group: the confined Code Mode worker pool, the MCP code-mode bridge, and the native binary tools that sit around the HyperPipe extension seam."
kind: "package-group"
---

# hyperpipe/ — HyperPipe extension packages

English | [中文](README.zh.md)

## Summary

The `hyperpipe/` group holds the HyperPipe extension packages that sit around the model loop: `sandbox/` registers `ctx.hyperpipeSandbox`, a pre-warmed pool of OS-confined Python workers; `codemode/` bridges the model to one MCP `2026-07-28` endpoint through two tools; and `tool-binaries/` turns a curated manifest of local executables into native `bin_<name>` tools. The [request-context policy](../context/hyperpipe-context/README.md) lives beside the other context plugins. Each package README owns its contract and configuration; the subsystem page owns the generated Cordis surface.

## Table of Contents

- [Packages](#packages)
- [Related documentation](#related-documentation)
- [Dev Note](#dev-note)

-----

<a id="packages"></a>
## Packages

The packages below extend Code Mode execution and model tool delivery; the subsystem reference owns the service surface and the Python sidecar owns the worker program.

| Package | Role | ctx key |
|---|---|---|
| [`sandbox/`](sandbox/README.md) | Pre-warmed pool of OS-confined Python Code Mode workers over the NDJSON sidecar boundary | `ctx.hyperpipeSandbox` |
| [`codemode/`](codemode/README.md) | Two-tool bridge (`mcp_search`, `mcp_execute`) to one MCP 2026-07-28 endpoint | registers on `ctx.tools` |
| [`tool-binaries/`](tool-binaries/README.md) | Native `bin_<name>` tools for a curated manifest of local binaries | registers on `ctx.tools` |

-----

<a id="related-documentation"></a>
## Related documentation

- [HyperPipe subsystem](../../docs/subsystems/hyperpipe.md) — the generated Cordis surface for the HyperPipe services and their failure classes.
- [hyperpipe-mcp3 sidecar service](../../services/hyperpipe-mcp3/README.md) — the vendored Python half, its worker program, and the boundary invariants.
- [HyperPipe failure taxonomy](../../docs/hyperpipe-failure-taxonomy.md) — the refusal, abort, and pause codes hosts classify.

<a id="dev-note"></a>
## Dev Note

<details>
<summary>Working context for maintainers — click to expand</summary>

None.

</details>
