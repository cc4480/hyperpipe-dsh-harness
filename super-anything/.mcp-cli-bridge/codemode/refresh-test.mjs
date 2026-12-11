import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'
import { readFileSync, copyFileSync } from 'node:fs'
import { join } from 'node:path'

const cwd = '/home/celos/.deepai-code/scratch/2026-11-29-ok-i-want-to-clone-b050f7b3/.mcp-cli-bridge/codemode'
const trial = join(cwd, '.catalog.trial.json')
copyFileSync(join(cwd, '.catalog.json'), trial)

const client = new Client({ name: 'probe', version: '1' })
await client.connect(new StdioClientTransport({
  command: process.execPath,
  args: ['server.js'],
  cwd,
  env: { ...process.env, CODEMODE_CONFIG: join(cwd, 'upstreams.json'), CODEMODE_CATALOG: trial },
}))

console.log('refresh ->', JSON.stringify(await client.callTool({ name: 'refresh', arguments: {} })).slice(0, 400))
const cat = JSON.parse(readFileSync(trial, 'utf8'))
let total = 0
for (const [k, v] of Object.entries(cat.servers || {})) { total += (v.tools || []).length; console.log(`  ${k}: ${(v.tools || []).length}`) }
console.log('TOTAL', total)

for (const q of ['rust migrate', 'android apk', 'screenshot click']) {
  const r = await client.callTool({ name: 'search', arguments: { query: q, limit: 3 } })
  console.log(`[${q}]`, JSON.parse(r.content[0].text).map(h => h.tool).join(', '))
}
await client.close()
