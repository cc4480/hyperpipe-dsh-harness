# @deepseek-ai/dsh-tool-binaries

Native tools for a curated manifest of local binaries. Each entry becomes one tool, `bin_<name>`, that spawns the executable with an argument array through `ctx.subprocess`: no shell, pipes or globs. Under the PTC root registry (`@deepseek-ai/dsh-tool-registry-ptc`) every tool is a method of the `run_code` SDK, so the model calls binaries from code, for example `await tools.bin_jq({ args: ['--version'] })`, with no MCP server between the model and the process.

## Use this package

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

## Model Experience

Each binary adds one tool definition of about 60 tokens to the tool list; under PTC they appear as SDK methods in the system prompt instead. A result is `{ binary, exitCode, stdout, stderr, timedOut }`, rendered as one header line, stdout, and stderr.

## Scope gate

For `network: true` binaries every host the argv names (URL hosts, IPv4 addresses and ranges, bare hostnames; option names and file-like values are skipped) must be loopback or an allowed target. A refusal is a `ToolArgsError` starting `SCOPE DENIED` and nothing is spawned.

## Known Limitations and Deferred Work

- Host detection is lexical: a target hidden in a file the binary reads (for example a target list) is not inspected.
- No real-composition test boots this plugin through the Loader yet.
