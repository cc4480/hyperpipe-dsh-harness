<p align="center">
  <img src="brand/png/anything-mark-512.png" width="96" alt="Anything">
</p>

<h1 align="center">anything</h1>

<p align="center"><em>The open-source capability layer for agents.</em><br>
655 tools · 16 apps · one call</p>

---

One gateway instead of one MCP server per app: 655 tools across 16 apps, reached
through code mode, with a playbook for each app.

Built on DeepSeek Harness's code-mode gateway: the agent writes JavaScript that calls `codemode.call('<server>.<tool>', args)`, so hundreds of tools cost a handful of tokens in the prompt and are discovered on demand.

## What is in here

| area | what it is |
|---|---|
| `.mcp-cli-bridge/` | the gateway: `manifest.json` (single source of truth), `caps.mjs` (gen/verify/map/doctor), `codemode/` (runtime), `capability-map.json` |
| `repos/alterego/pc-agent` | AlterEgo PC bridge — desktop eyes/hands (109 tools, Linux provider) |
| `repos/binary-anything` | Binary Anything — code-mode for local executables (4 tools, see Binaries note below) |
| `repos/autonomy-anything` | Autonomy Anything — goal queue + armed/observe loop over superagent tickets (6 tools) |
| `.dsh-standalone/home/skills/cap-*` | one skill per app: trigger phrases, ordered playbook, gates |
| `.dsh-standalone/home/skills/dsh-ops` | operating knowledge for this install |
| `.ua/` | knowledge graph of this app, served by understand-anything; rebuild via `cli-bridge.understand_build_graph` |
| [`docs/`](docs/index.md) | quickstart, per-app pages, use cases, architecture, autonomy |
| [`site/`](site/index.html) | landing page: hero, apps grid, how it works, brand palette |

## Apps

| app | tools | unique names | domain | first tool | skill |
|---|---:|---:|---|---|---|
| `rea` | 274 | 157 | reverse-engineering | `binary_session` | `cap-rea` |
| `rea-android` | 117 | 0 | android-reverse-engineering | `inspect_android_package` | `cap-rea-android` |
| `alterego` | 109 | 108 | desktop-control | `desktop_state` | `cap-alterego` |
| `craft-anything` | 30 | 30 | clean-room-rebuild | `core_targets_list` | `cap-craft-anything` |
| `rust-anything` | 25 | 25 | rust-migration | `analyze` | `cap-rust-anything` |
| `superagent` | 15 | 15 | agent-orchestration | `orchestrator_read` | `cap-superagent` |
| `webcrawl-anything` | 10 | 9 | web-research | `web_search` | `cap-webcrawl-anything` |
| `api-anything` | 9 | 9 | api-learning | `list_sites` | `cap-api-anything` |
| `understand-anything` | 6 | 6 | code-understanding | `understand_status` | `cap-understand-anything` |
| `mcp-anything` | 5 | 5 | mcp-building | `mcp_analyze` | `cap-mcp-anything` |
| `autonomy-anything` | 6 | 6 | autonomy-loop | `autonomy_status` | `cap-autonomy-anything` |
| `binary-anything` | 4 | 3 | binary-execution | `binary_list` | `cap-binary-anything` |
| `CLI-Anything` | 3 | 3 | app-harnesses | `cli_hub_list` | `cap-cli-anything` |
| `binbridge` | 3 | 2 | binary-execution | `list_binaries` | `cap-binbridge` |
| `skarn` | 3 | 3 | tool-discovery | `search` | `cap-skarn` |
| `parse-anything` | 1 | 1 | documents | `parse_document` | `cap-parse-anything` |

Unique counts differ from totals because `rea-android` reuses `rea`'s tool names (117 shared) and `web_search` exists in two apps.

## Upstreams

| upstream | tools |
|---|---:|
| `cli-bridge` | 40 |
| `craft-anything` | 30 |
| `api-anything` | 9 |
| `rea` | 274 |
| `rea-android` | 117 |
| `webcrawl` | 10 |
| `understand-anything` | 6 |
| `rust-anything` | 25 |
| `alterego` | 109 |
| `superagent` | 15 |
| `binbridge` | 3 |
| `skarn` | 3 |
| `binary-anything` | 4 |
| `autonomy-anything` | 6 |

## How a request is routed

1. The user names an app ("rust anything", "rea android", "craft anything") or describes a task.
2. The matching `cap-*` skill loads: trigger phrases, **order of operations**, gates, traps.
3. `codemode.search` / `describe` narrows the tool, then `execute` runs it.

`cap-routing` maps phrases to apps when the request does not name one.


## Autonomy loop

`repos/autonomy-anything` adds the intake superagent lacks: a goal queue, an armed/observe
gate, and a loop that turns queued goals into tickets through the superagent bridge. It is
observe-only until the bridge `/work` route and worker codemode entry are applied and the
profile restarts (see `repos/autonomy-anything/patch/`).

## The tools come from 14 upstream repos

This repo is **separate from the tools it drives**. The capability layer wraps third-party projects kept in `~/anything-suite/`:

- rea, REA-ReverseEngineerAndroid, craft-anything, rust-anything, webcrawl-anything, api-anything, parse-anything, mcp-anything, CLI-Anything, Understand-Anything, RAG-Anything, migrate-anything, anything-cli, dsh-rust-anything, dsh-superagent-prototype, anythingmcp, plus the DSH harness itself.
- Licenses stay with those projects (MIT / Apache-2.0; anythingmcp is AGPL-3.0 and is **not** wired here).
- Our own apps in `repos/` are the only executables this repo owns.

## Adding a capability

```sh
cd .mcp-cli-bridge
node caps.mjs gen && node caps.mjs verify && node caps.mjs doctor
node caps.mjs map          # rewrites capability-map.json + cap-* skills
```

Then refresh the gateway. An app costs one `guidance` block in `manifest.json`.

**Binaries — single source of truth.** `.mcp-cli-bridge/manifest.json` (`binaries`, currently 17) is the source of truth for the gateway binary whitelist; `node caps.mjs gen` renders it to `.mcp-cli-bridge/codemode/binaries.json`. `repos/binary-anything/binaries.json` (currently 23 entries) is that app's own runtime whitelist and has drifted from the manifest (it adds app CLIs such as `craft-anything`, `rea`, `anthropic-api`) — reconciling/merging the two files is a follow-up, deliberately not done here (behaviour risk: `binbridge` serves the manifest list).

## Health

```sh
sh ~/Desktop/anything/dsh-selfcheck.sh   # all layers, includes map-drift check
sh ~/Desktop/anything/dsh-evals.sh       # 13 assertions
sh ~/Desktop/anything/dsh-conform.sh     # protocol conformance (L3)
```

## Layout

```
manifest.json          capability manifest (upstreams, wrappers, binaries, guidance)
caps.mjs               gen | verify | map | doctor | matrix | list | show
codemode/              gateway runtime + generated configs + live catalog
capability-map.json    app -> tools -> entry points (generated)
repos/                 our apps (alterego, binary-anything)
```

## Notes

- `binary-anything` and `binbridge` both remain: `binbridge` is the stable built-in over the manifest's 17 binaries (source of truth: `.mcp-cli-bridge/manifest.json`); `binary-anything` is the app-owned, extensible surface (23 entries in `repos/binary-anything/binaries.json` incl. app CLIs — known drift from the manifest, see “Binaries — single source of truth” above).
- The speech-to-text ONNX model (~228MB) is intentionally untracked; it stays on disk under `.dsh-standalone/home/speech-to-text/sensevoice/models/`.

---

[![](https://img.shields.io/badge/powered_by-dsh-4D6BFE?style=flat-square&logo=deepseek&logoColor=white)](https://github.com/deepseek-ai/deepseek-harness)
