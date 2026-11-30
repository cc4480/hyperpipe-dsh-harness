import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const CWD = resolve(HERE, '..')
const client = new Client({ name: 'token-audit', version: '1' }, { capabilities: {} })
await client.connect(new StdioClientTransport({
  command: process.execPath, args: ['server.js'], cwd: CWD,
  env: { ...process.env, CODEMODE_CONFIG: CWD + '/upstreams.json', CODEMODE_CATALOG: CWD + '/.catalog.json', CODEMODE_SELF_UPDATE: '0' },
}))
const meta = await client.listTools()
await client.close()

const catalog = JSON.parse(readFileSync(CWD + '/.catalog.json', 'utf8'))
const all = []
for (const [server, entry] of Object.entries(catalog.servers)) {
  for (const tool of entry.tools || []) all.push({ server, name: tool.name, description: tool.description || '', inputSchema: tool.inputSchema || {} })
}

const metaJson = JSON.stringify(meta.tools)
const fullJson = JSON.stringify(all)
const tokens = (s) => Math.ceil(s.length / 4)
const out = {
  method: 'serialize definition JSON, tokens = ceil(chars / 4)',
  meta_surface: { tools: meta.tools.map(t => t.name), chars: metaJson.length, tokens: tokens(metaJson) },
  full_catalog: { tools: all.length, chars: fullJson.length, tokens: tokens(fullJson), avg_tokens_per_tool: Math.round(tokens(fullJson) / all.length) },
  saved_pct: Math.round((1 - tokens(metaJson) / tokens(fullJson)) * 1000) / 10,
}
console.log(JSON.stringify(out, null, 2))
