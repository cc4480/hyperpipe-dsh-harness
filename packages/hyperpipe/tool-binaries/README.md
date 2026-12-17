---
description: "Native model-facing tools for a curated manifest of local binaries: argv-only spawn through ctx.subprocess, output caps, and a target scope gate for network tools, for users and maintainers wiring binary tools."
kind: "package-reference"
---

# @deepseek-ai/dsh-tool-binaries

English | [中文](README.zh.md)

## Summary

`dsh-tool-binaries` registers native tools for a curated manifest of local binaries: each entry becomes one `bin_<name>` tool that spawns the executable with an argument array through `ctx.subprocess`, with no shell, pipes, or globs. Results carry the exit code, capped stdout and stderr, and a timeout flag; `network` tools refuse hosts outside loopback or configured allowed targets. Under the PTC root registry each tool is a method of the `run_code` SDK, so the model calls binaries from code with no MCP server in between.

## Table of Contents

- [Use this package](#use-this-package)
- [Understand the implementation](#understand-the-implementation)
- [Further Exploration](#further-exploration)
- [Model Experience](#model-experience)
- [Known Limitations and Deferred Work](#known-limitations-and-deferred-work)
- [Dev Note](#dev-note)

-----

<a id="use-this-package"></a>
## Use this package

Native tools for a curated manifest of local binaries. Each entry becomes one tool, `bin_<name>`, that spawns the executable with an argument array through `ctx.subprocess`: no shell, pipes or globs. Under the PTC root registry (`@deepseek-ai/dsh-tool-registry-ptc`) every tool is a method of the `run_code` SDK, so the model calls binaries from code, for example `await tools.bin_jq({ args: ['--version'] })`, with no MCP server between the model and the process.

```yaml
- id: tool-binaries
  name: '@deepseek-ai/dsh-tool-binaries'
  config:
    allowedTargets: [lab.example.com, .test.internal]
    binaries:
      - { name: jq, path: /usr/bin/jq, description: JSON query and transform. }
      - { name: nmap, path: /usr/bin/nmap, description: Port and service scanner., network: true }
```

| Field | Default | Meaning |
|---|---|---|
| `binaries` | required | `name`, absolute `path`, one-line `description`, optional `network` |
| `allowedTargets` | `[]` | Hosts besides this machine that `network` binaries may name; a leading `.` covers subdomains |
| `defaultTimeoutMs` | `120000` | Run budget when a call gives none |
| `maxTimeoutMs` | `600000` | Largest budget a call may request |
| `maxOutputBytes` | `65536` | Retained stdout bytes; stderr keeps a quarter |

Load fails when a path is relative, an executable is missing, or two names map to one tool name.

-----

<a id="understand-the-implementation"></a>
## Understand the implementation

<details>
<summary>Implementation internals — click to expand</summary>

### Scope gate

For `network: true` binaries every host the argv names (URL hosts, IPv4 addresses and ranges, bare hostnames; option names and file-like values are skipped) must be loopback or an allowed target. A refusal is a `ToolArgsError` starting `SCOPE DENIED` and nothing is spawned.

### Result rendering

A run result is `{ binary, exitCode, stdout, stderr, timedOut }`, rendered as one header line, stdout, and an optional `[stderr]` section. The header is `<binary> exit=<exitCode>`, with ` (timed out)` appended when the deadline ended the run; a signal-terminated process reports `-1`. Stdout keeps up to `maxOutputBytes`, stderr a quarter of that.

</details>

-----

<a id="further-exploration"></a>
## Further Exploration

- [HyperPipe subsystem](../../../docs/subsystems/hyperpipe.md) — the generated Cordis surface and the sibling HyperPipe extensions.
- [Generated configuration catalog](../../../docs/config-catalog.md#deepseek-aidsh-tool-binaries) — every accepted config field and its source declaration.
- [HyperPipe failure taxonomy](../../../docs/hyperpipe-failure-taxonomy.md) — the refusal, abort, and pause codes hosts classify.

-----

<a id="model-experience"></a>
## Model Experience

### Binary tool definitions

#### What the model sees

Each manifest entry adds one tool `bin_<name>` with a one-line description, an `args` array of strings, and an optional `timeoutMs`; the description states the argument rules (`no shell, pipes or globs`) and, for network tools, the configured-target warning. Under the PTC root registry every tool appears as a method of the `run_code` SDK, for example `await tools.bin_jq({ args: ['--version'] })`.

#### Token effect

Each binary adds one tool definition of about 60 tokens to the tool list; under PTC they appear as SDK methods in the system prompt instead.

#### KV Cache effect

Tool definitions stay prefix-stable while the manifest and registration are unchanged; adding, removing, or renaming a binary changes the tool list and invalidates reuse from that point.

### Binary run results

#### What the model sees

A run returns `{ binary, exitCode, stdout, stderr, timedOut }`, rendered as one header line, stdout, and an optional `[stderr]` section. A refused network target returns a `ToolArgsError` whose message starts `SCOPE DENIED`, and nothing is spawned.

#### Token effect

Stdout is capped at `maxOutputBytes` (65,536 bytes by default) and stderr at a quarter of that per run; the returned text is resent until compaction.

#### KV Cache effect

Run results append after the reusable request prefix; nothing earlier in the conversation changes.

## Known Limitations and Deferred Work

<a id="known-limitations-and-deferred-work"></a>

- Host detection is lexical: a target hidden in a file the binary reads (for example a target list) is not inspected.
- No real-composition test boots this plugin through the Loader yet.
- Every configured binary must be an absolute existing executable at load time; a relative path, missing file, or duplicated tool name fails config validation.

-----

<a id="dev-note"></a>
### Dev Note

<details>
<summary>Working context for maintainers — click to expand</summary>

`tests/scope.spec.ts` covers target extraction (`targetsOf`), loopback and allowed-host matching, refusal lists, tool-name sanitizing, defaults, and loud config failures. Run the suite with:

```sh
PATH=/home/celos/.nvm/versions/node/v24.22.3/bin:$PATH ./node_modules/.bin/vitest run packages/hyperpipe/tool-binaries
```

</details>
