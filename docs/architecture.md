<p align="center"><img src="../brand/png/anything-mark-512.png" width="56" alt="Anything"></p>

# Architecture

One gateway, one manifest, generated configs, skills on top.

```
manifest.json ──gen──> upstreams.json / tools.json / binaries.json
      │                        │
      │                        ▼
      │              codemode gateway (MCP)
      │                 search · describe · execute
      │                        │
      │                        ▼
      │            15 apps / 642 tools
      │
      └──map/docs──> capability-map.json + cap-* skills + docs/apps
```

## Pieces

| piece | role |
|---|---|
| `manifest.json` | single source of truth: upstreams, wrappers, binaries, guidance |
| `caps.mjs` | `gen`, `verify`, `doctor`, `map`, `docs` |
| `codemode/` | gateway runtime, generated configs, live catalog |
| `capability-map.json` | app → tools → entry points, generated |
| `skills/cap-*` | one playbook per app, generated from the map |
| `docs/` | this site; app pages generated, narrative pages authored |

## Request flow

1. The agent searches by intent (`codemode.search`).
2. It reads one schema (`describe`), never the whole catalog.
3. It writes one call (`execute` / `call`), which the gateway routes to the app.
4. The app answers; the agent acts on the result.

Tool schemas never enter the prompt until they are needed — that is the code-mode
trade: a small fixed surface, discovery on demand.

## Drift guards

| guard | catches |
|---|---|
| `caps.mjs verify` | generated configs differing from the manifest |
| `caps.mjs map --check` | capability-map or skills drifting |
| `caps.mjs docs --check` | app docs drifting from the live catalog |
| `doctor` | upstream commands or cwds that no longer resolve |
| self-check | all of the above plus gateway heartbeat |

## Adding a capability

```sh
cd .mcp-cli-bridge
node caps.mjs gen && node caps.mjs verify && node caps.mjs doctor
```

Refresh the gateway **before** generating the map and docs. Both are computed from
the live catalog, so running them first bakes a stale tool count into
`capability-map.json` and `map --check` then fails on a configuration that is
actually correct:

```sh
node caps.mjs map && node caps.mjs docs
node caps.mjs map --check && node caps.mjs docs --check
```

A binary costs one entry in
`repos/binary-anything/binaries.json`; an app costs one `guidance` block.

---

[![](https://img.shields.io/badge/powered_by-dsh-4D6BFE?style=flat-square&logo=deepseek&logoColor=white)](https://github.com/deepseek-ai/deepseek-harness)
