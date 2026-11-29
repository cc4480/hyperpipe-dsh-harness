import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'

const cwd = '/home/celos/.deepai-code/scratch/2026-11-29-ok-i-want-to-clone-b050f7b3/.mcp-cli-bridge/codemode'
const catalog = '/tmp/catalog-live.json'

const c = new Client({ name: 'probe', version: '1' })
await c.connect(new StdioClientTransport({
  command: process.execPath,
  args: ['server.js'],
  cwd,
  env: { ...process.env, CODEMODE_CONFIG: cwd + '/upstreams.json', CODEMODE_CATALOG: catalog },
}))

const refresh = await c.callTool({ name: 'refresh', arguments: {} })
console.log('REFRESH:', refresh.content[0].text.replace(/\s+/g, ' ').slice(0, 300))

const search = await c.callTool({ name: 'search', arguments: { query: 'orchestrator', limit: 6 } })
const hits = JSON.parse(search.content[0].text)
console.log('SEARCH orchestrator ->', hits.length, 'hits')
for (const h of hits) console.log('  ', h.tool, '|', h.args.slice(0, 60))

const run = await c.callTool({
  name: 'execute',
  arguments: { code: "const r = await codemode.call('superagent.orchestrator_read', {}); return r;" },
})
console.log('EXECUTE:', String(run.content?.[0]?.text ?? '').replace(/\s+/g, ' ').slice(0, 600))

await c.close()
