# PTC all tools

Adds one agent preset, `ptc-all`, that is the shipped `standard` preset with a single
row added: `@deepseek-ai/dsh-tool-registry-ptc`, the program root.

## What it changes

With the program root mounted, the scope has exactly one directly callable entry,
`run_code`. Every tool the preset already mounted — `bash`, `read`, `write`, `edit`,
`apply_patch`, `glob`, `grep`, `read_image`, `job_*`, `web_search`, `web_fetch`,
`skill`, `todo_write`, `present`, `subagent`, `subagent_fork`, `send_message`,
`list_agents`, `wait_agent`, `schedule_*`, `goal_*`, `ask_user_question`,
`plugin_manager`, `cordis_inspect`, `workflow`, `document_*` — remains registered and
becomes a binding that programs call. Nothing is removed: the generated patch differs
from `standard.patch.yml` by the preset id, a `name`, and exactly one added plugin row.

`cordis_inspect` is kept deliberately. The shipped `ptc` preset drops it; this one does
not, so runtime inspection stays available inside programs.

## Why

The standard preset ships one JSON Schema per tool in every request. Collapsing the
surface to a single entry replaces those schemas with one entry schema plus a generated
TypeScript SDK declaration. On the 40-tool surface measured here the cost moves from
roughly 6–7k prompt tokens to roughly 2.5–3.5k, with no tool removed.

The gain is smaller than MCP code mode's headline numbers, which come from catalogs of
thousands of tools where nothing is preloaded. Tools behind an MCP gateway that already
exposes only `search`/`describe`/`execute` are unaffected by this change.

## Tradeoffs to verify before adopting

- `run_code` is exclusive and serial at the root; parallel-safe nested calls are limited
  by `maxParallelSubCalls` (default 10).
- Each program gets a total tool-call allowance derived from `maxSubCallsPerMinute`
  (default 1024); exhausting it aborts the whole program.
- Tool results that are images are delivered through the program's `inspect` path rather
  than as a direct tool result.
- `workflow` is kept enabled here while the shipped `ptc` preset disables both
  `workflow` and `workflow-ptc`. Validate agent orchestration inside a program before
  relying on it.
- Preset changes apply to new sessions only; existing sessions keep the preset revision
  they started with.

## Install

```sh
dsh plugin --profile <profile> add </home/celos/Desktop/dsh-ptc-all>
```

or, with the plugin manager tool, `install_bundle` with this directory as the target.
Then pick **PTC all** in the new-session preset picker.
