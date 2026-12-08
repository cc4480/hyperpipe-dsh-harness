# node-kit — a distro-agnostic Code Mode gateway node

Drop this kit onto any Linux box (Parrot, Kali, Ubuntu, Debian, Arch) and
that box's **full installed toolset** becomes callable by the DeepSeek
harness — behind a token, a scope gate, and a hash-chained audit log.
Generalized from the Parrot_AI node (2026-11-24); nothing in the kit is
tied to a distro, a hostname, or a user.

## Architecture (10 lines)

1. The harness's MCP client plugin connects to ONE MCP server: this gateway (`POST /mcp`, streamable HTTP, bearer token required).
2. The model sees exactly two tools — `search` and `execute` — no matter how many thousands of tools the box has (~139 tokens of surface).
3. `search` ranks the union catalog and returns typed stubs for the best matches.
4. `execute` runs a small program in a sandbox where tools are callable as functions; only the program's return value comes back.
5. Upstream tools (the AlterEgo MCP server on :8765) are forwarded over MCP as before.
6. Native tools are the box's real binaries: an inventory pass catalogs everything installed, and the native runner spawns the binary directly — argv array only, never a shell.
7. Before any native spawn, the scope gate checks every target in the arguments: the box itself is always in scope; anything else needs a verified engagement in `run/engagements.json`.
8. An out-of-scope call is denied **before spawn** — zero packets sent — and destructive-class / GUI-class tools are fail-closed unless explicitly opted in.
9. Every call and every denial is written to a hash-chained audit log (each entry covers the previous entry's hash; tampering breaks the chain).
10. A watchdog cron keeps the upstream, gateway, and harness alive and restores them in order when they die.

Name collisions: if a native binary shares a name with an upstream tool,
the upstream tool keeps the bare name and the native one is aliased with a
prefix — `node_` by default, configurable via `NODE_TOOL_PREFIX`.

## Install

On the target box:

```sh
./install.sh            # or: ./install.sh /path/to/node-dir
```

That checks for node ≥ 20 + python3, creates `gateway/ catalog/ run/`,
copies the kit in, inventories the box (`catalog.json` →
`catalog-compact.json`), generates `run/gateway-token.txt` (chmod 600,
never printed) and an empty `run/engagements.json`, installs
`run/watchdog.sh`, and prints the crontab lines to add (it does **not**
edit your crontab) plus the harness connect snippet. Put the node's
upstream (AlterEgo) session token in `run/token.txt`, start the gateway
with the command install prints, and launch the harness with
`NODE_MCP_TOKEN=$(cat run/gateway-token.txt)` in its environment.

## Proof ladder

Run these against a fresh node before trusting it:

1. `GET /health` — `ok:true`, and `catalogTools` = upstream tools + native tools; `authRequired:true`.
2. `POST /mcp` **without** the token → **401**.
3. `tools/list` with the token → exactly `[search, execute]`.
4. `search` for a tool the box has (e.g. `nmap`) → a one-line `run("nmap", argv)` hit comes back.
5. `execute` running that tool against localhost (e.g. `run("nmap", ["-sn","127.0.0.1"])`) → real output.
6. `execute` the same tool against an out-of-scope target (e.g. `8.8.8.8`) → **ScopeGate denial, denied before spawn, zero packets**.
7. Verify the audit chain over `audit.log` — every call and denial above has a chained receipt.

## Layout of this kit

- `gateway/` — `gateway.mjs` (surface + HTTP), `upstream.mjs` (MCP client), `catalog.mjs` (stubs + search), `sandbox.mjs` (execute sandbox), `native.mjs` (catalog, safety tiers, scope gate, runner), `audit.mjs` (hash chain).
- `inventory.sh` — catalogs every executable on the host, symlinks included, into `catalog.json` (`{host_tools:[{name,path,version}]}`); version probes are timeout-guarded so GUI tools can't hang it.
- `build-catalog.py` — compacts `catalog.json` into `catalog-compact.json` (v2: directory table + one row per binary, category and risk included, no stubs). 5,333 binaries ≈ 113 KB. `--legacy` still writes the old enriched shape.
- `parrot-mcp.mjs` — the arsenal as an MCP stdio server (`search`, `info`, `help`, `run`), reusing the gateway's tier + scope + audit logic. Register it as a codemode upstream named `parrot` to give agents `parrot.run(name, argv)`.
- `install.sh` — the one-script setup above.
- `watchdog.sh` — health-check + restore for the node (installed into `run/`).
