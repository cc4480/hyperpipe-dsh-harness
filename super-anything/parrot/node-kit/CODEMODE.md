# Using Parrot AI as an MCP tool surface

Parrot AI is self-contained. This repository does not install anything into another
app, does not read another app's configuration, and does not require another app to run.

There are two surfaces, both backed by the same catalog and the same `NativeRunner`
(tiers, scope gate, hash-chained audit):

| Surface | Entry | Shape |
|---|---|---|
| HTTP code-mode gateway | `gateway/gateway.mjs` (`:8091`) | two tools: `search`, `execute` |
| Stdio MCP server | `parrot-mcp.mjs` | four tools: `search`, `info`, `help`, `run` |

## Stdio MCP server

```sh
cd node-kit
PARROT_CATALOG=../catalog-compact.json \
PARROT_ENGAGEMENTS=/path/to/engagements.json \
PARROT_AUDIT_LOG=$HOME/.local/state/parrot-ai/mcp-audit.log \
node parrot-mcp.mjs
```

| Env | Default | Meaning |
|---|---|---|
| `PARROT_CATALOG` | `../catalog-compact.json` | v1 or v2 catalog |
| `PARROT_ENGAGEMENTS` | empty (fail closed) | verified engagements file |
| `PARROT_AUDIT_LOG` | `~/.local/state/parrot-ai/mcp-audit.log` | hash-chained receipts |
| `PARROT_ENABLE_DESTRUCTIVE` | `0` | opt in to destructive/GUI classes |
| `PARROT_MAX_OUTPUT` | `12000` | per-stream character cap |

Tools:

- `search({query, limit})` — name/category/purpose search over 5,333 binaries
- `info({name})` — path, tier, category, description
- `help({name})` — `--help`, falling back to `-h`, 15 s cap
- `run({name, args, timeout_ms})` — argv-only spawn; default 100 s, max 600 s

Tiers: `local` 5,194 · `network` 69 · `destructive` 65 · `gui` 5. Network targets
must resolve to this host or a verified engagement; destructive/GUI classes are
refused unless `PARROT_ENABLE_DESTRUCTIVE=1`.

## Optional use by another MCP host

If you choose to connect another MCP host, add the entry to **that host's** config
yourself. This repository does not modify any other app.

```json
{
  "parrot": {
    "transport": "stdio",
    "command": "node",
    "args": ["parrot-mcp.mjs"],
    "cwd": "/path/to/parrot-ai/node-kit",
    "env": {
      "PARROT_CATALOG": "/path/to/parrot-ai/catalog-compact.json",
      "PARROT_ENGAGEMENTS": "/path/to/parrot-ai/run/engagements.json",
      "PARROT_AUDIT_LOG": "/path/to/parrot-ai/run/mcp-audit.log",
      "PARROT_ENABLE_DESTRUCTIVE": "0"
    }
  }
}
```

`node-kit/skills/cap-parrot/SKILL.md` is the discovery playbook for agents.

## Fire status

`FIRE-REPORT.md` records the 5,333-entry sweep: 5,243 fired, 68 wrote output then
waited, 22 GUI/server/TTY entries classified, 0 missing, 0 spawn errors.

## Verify a checkout

```sh
node node-kit/verify.mjs
```

Checks the catalog, the four MCP tools, a local `jq` run, and the scope denial.
Add the live gateway checks with:

```sh
PARROT_GATEWAY_URL=http://127.0.0.1:8091 \
PARROT_GATEWAY_TOKEN_FILE=~/parrot-ai/run/gateway-token.txt \
  node node-kit/verify.mjs
```
