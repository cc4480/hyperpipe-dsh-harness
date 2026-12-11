# Binary Anything

**Code-mode for local executables.** One small, stable surface —
`binary_list`, `binary_help`, `binary_run` — over a manifest of binaries,
instead of attaching a whole application as an MCP server with hundreds of
tools.

```json
{
  "name": "jq",
  "command": ["/usr/bin/jq"],
  "description": "JSON query and transform",
  "tags": ["json", "transform"],
  "help": ["--help"]
}
```

A new capability costs a manifest entry, not a hand-written tool wrapper or
a new upstream server. Arguments are spawned as an array (never through a
shell), output is capped so one noisy binary cannot flood the model context,
and every call is reached through the same code-mode gateway.

## Why "binaries instead of apps"

| whole app as MCP | binary-anything |
|---|---|
| rea: 274 tools | `rea` command + its own `--help` |
| craft: 30–331 tools | `craft-anything-cli` subcommands |
| rust-anything: 25 tools | `rust-anything analyze ...` |
| parse-anything: 1 wrapper | `parse-anything <path>` |
| each app = upstream, schema, version | each app = one manifest line |

The trade-off is deliberate: you lose per-tool descriptions and typed
schemas, and you gain a uniform surface, trivial extensibility, and no
version skew between an app's MCP server and its CLI.

## Run

```sh
node src/server.mjs          # MCP over stdio
npm test                     # smoke test (handshake + jq call)
```

Environment:

- `BINARY_ANYTHING_MANIFEST` — alternate manifest path
- `BINARY_ANYTHING_MAX_OUTPUT` — per-stream cap (default 12000 chars)
- `BINARY_ANYTHING_TIMEOUT_MS` — default timeout (default 120000)

## Tools

| tool | arguments | returns |
|---|---|---|
| `binary_list` | `tag?`, `query?` | `[{name, description, tags}]` |
| `binary_info` | `name` | the manifest entry (command, tags, help) |
| `binary_help` | `name` | help text (runs the entry's `help` argv, capped) |
| `binary_run` | `name`, `args?`, `stdin?`, `cwd?`, `timeout_ms?` | `{exit, stdout, stderr, timed_out, duration_ms, truncated}` |

`${NODE}` in a command resolves to the running Node binary, so Node-based
app CLIs need no absolute interpreter path.
