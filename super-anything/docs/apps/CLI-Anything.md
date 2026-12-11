<p align="center"><img src="../../brand/png/anything-mark-512.png" width="56" alt="Anything"></p>

# CLI-Anything

**app-harnesses** · 3 tools (3 unique) · skill `cap-cli-anything`

**Trigger:** "cli anything", "install a cli harness", "blender cli"

Discover, inspect, or install a per-application CLI harness (Blender, Audacity, Calibre, ChromaDB, ...).

> Not for: Driving the GUI itself (alterego), or generic coding.

## Start here

| tool | what it does |
|---|---|
| `cli_hub_list` | List installable CLIs in the CLI-Anything catalog. |
| `cli_hub_info` | Show catalog details for one CLI-Anything CLI. |
| `cli_hub_install` | Install a CLI-Anything harness by name. |

## Rules

- Only the cli-hub catalogue is wired (3 wrappers); the ~69 harnesses themselves are not installed.
- cli-hub is cli-anything-hub 0.4.1 (github.com/HKUDS/CLI-Anything) in super-anything/tools/anything-venv, with its HOME at super-anything/.homes/cli-hub.

## Gates

- Only the catalogue is wired; harnesses are not installed until you install them.

## Wiring

- server prefix: `CLI-Anything.`
- docs: `/home/celos/anything-suite/CLI-Anything/README.md`
- discover: `codemode.search("CLI-Anything")` then `describe` then `execute`

---

[![](https://img.shields.io/badge/powered_by-dsh-4D6BFE?style=flat-square&logo=deepseek&logoColor=white)](https://github.com/deepseek-ai/deepseek-harness)
