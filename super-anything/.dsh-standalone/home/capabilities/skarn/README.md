# skarn (standalone capability)

MCP-over-**stdio** gateway: sandboxed shell + token compression + Code Mode.
No port is opened.

## Launch
- command: `<this dir>/skarn`
- args: `serve`
- cwd: `<this dir>`   (loads `./skarn.toml`; equivalence: `--config <this dir>/skarn.toml`)

## Runtime set
- `skarn` (8.8 MB, hardlinked from the source repo; only system libs at runtime)
- `skarn.toml` (optional — without it the server starts with 0 downstream tools)

Everything else is compiled in (compression rules via `include_str!`, QuickJS
statically linked). The hidden `__worker` subcommand re-execs `current_exe`, so
no helper binary is needed.

## Readiness probe
    printf '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2024-11-05","capabilities":{},"clientInfo":{"name":"probe","version":"1"}}}\n' | timeout 25 ./skarn serve

## Caveat
`[servers.clibridge]` in `skarn.toml` points at the sibling cli-bridge
capability (outside this dir). Its cwd must stay project-root-relative because
its wrappers use `repos/<name>` paths. If it is missing, startup still succeeds
with 0 tools (error logged). Delete that block for a fully hermetic server.
