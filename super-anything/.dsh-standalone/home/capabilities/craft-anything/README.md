# Craft Anything MCP capability (self-contained)

Statically bundled Rust binary: assets, icons, fonts, locales, toolchain tables and
Ghidra bridge scripts are embedded at compile time (include_bytes!/include_str!).
No files from the source repo are read at runtime.

Launch:

- command: `<this dir>/bin/craft-anything-cli`
- args: `["mcp"]`
- cwd: `<this dir>`
- env: none required

State/config (settings, engine store, logs) lives in the platform config dir
(`~/.config/craft-anything`) unless `CRAFT_ANYTHING_CONFIG_DIR` is set.
Optional isolation: set `CRAFT_ANYTHING_CONFIG_DIR=<this dir>/data` to keep all
state inside the capability directory.
