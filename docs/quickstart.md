<p align="center"><img src="../brand/png/anything-mark-512.png" width="56" alt="Anything"></p>

# Quickstart

A working capability call in five minutes.

## 1. Check the checkout

```sh
cd .mcp-cli-bridge
node caps.mjs verify     # configs match manifest.json
node caps.mjs doctor     # every upstream command resolves
node caps.mjs list       # what is attached right now
```

If a generated file drifted, `node caps.mjs gen` rewrites it. If an upstream is
broken, `doctor` names the missing path.

## 2. Attach the gateway

Anything is an MCP server: `node .mcp-cli-bridge/codemode/server.js` with

```
CODEMODE_CONFIG  .mcp-cli-bridge/codemode/upstreams.json
CODEMODE_CATALOG .mcp-cli-bridge/codemode/.catalog.json
```

A DSH profile mounts it as `@deepseek-ai/dsh-mcp-client` (see the profile's
`cordis.patch.yml`). After changing the manifest, regenerate and refresh the
gateway from your client.

## 3. First call

The gateway exposes three meta-tools: `search`, `describe`, `execute`.

```js
const hits = await codemode.search('parse a pdf');
const tool = await codemode.describe('cli-bridge.parse_document');
const out  = await codemode.call('cli-bridge.parse_document',
  { path: '/home/you/file.pdf', format: 'content' });
```

That is the whole pattern: search by intent, describe to see the schema, execute
with a real call.

## 4. Three recipes

| goal | call |
|---|---|
| extract a document | `cli-bridge.parse_document {path, format}` |
| run a binary | `binary-anything.binary_run {name:"jq", args:["-n","{}"]}` |
| look at the desktop | `alterego.desktop_state {}` |

## 5. Where to go next

- [Apps](apps/README.md) for triggers and rules per app
- [Use cases](use-cases.md) for multi-step scenarios
- [Autonomy](autonomy.md) to turn goals into tickets

## Troubleshooting

| symptom | cause | fix |
|---|---|---|
| `catalog STALE` | manifest changed, gateway not refreshed | regenerate, then refresh |
| `unknown binary` | not in the whitelist | add it to `binaries.json` |
| empty output, exit 0 | a wrapper that prints nothing | check the wrapper's expected output |
| `unauthorized` on the panel | DSH host auth | use the bridge tools, not the panel API |

---

[![](https://img.shields.io/badge/powered_by-dsh-4D6BFE?style=flat-square&logo=deepseek&logoColor=white)](https://github.com/deepseek-ai/deepseek-harness)
