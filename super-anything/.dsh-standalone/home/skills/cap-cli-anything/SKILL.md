---
name: cap-cli-anything
description: 'Trigger: "cli anything", "install a cli harness", "blender cli". Discover, inspect, or install a per-application CLI harness (Blender, Audacity, Calibre, ChromaDB, ...). Skip when: Driving the GUI itself (alterego), or generic coding.'
---

# CLI-Anything — app-harnesses

Discover, inspect, or install a per-application CLI harness (Blender, Audacity, Calibre, ChromaDB, ...).

## Order of operations

1. `cli_hub_list` — list installable harnesses
2. `cli_hub_info` — inspect one harness
3. `cli_hub_install` — install by catalog name

## Start here

| tool | what it does |
|---|---|
| `cli_hub_list` | List installable CLIs in the CLI-Anything catalog. |
| `cli_hub_info` | Show catalog details for one CLI-Anything CLI. |
| `cli_hub_install` | Install a CLI-Anything harness by name. |

## Gates

- Only the catalogue is wired; harnesses are not installed until you install them.

## Rules

- Do not use this app when: Driving the GUI itself (alterego), or generic coding.
- Only the cli-hub catalogue is wired (3 wrappers); the ~69 harnesses themselves are not installed.
- cli-hub is cli-anything-hub 0.4.1 (github.com/HKUDS/CLI-Anything) in super-anything/tools/anything-venv, with its HOME at super-anything/.homes/cli-hub.

## Wiring

- upstream `cli-bridge` — 3 tools, 3 unique names
- docs: `/home/celos/anything-suite/CLI-Anything/README.md`
- discover: `codemode.search("CLI-Anything")` -> `describe` -> `execute`
