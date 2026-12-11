import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'

const cwd = '/home/celos/.deepai-code/scratch/2026-11-29-ok-i-want-to-clone-b050f7b3/.mcp-cli-bridge/codemode'
const transport = new StdioClientTransport({
  command: process.execPath,
  args: ['server.js'],
  cwd,
  env: {
    ...process.env,
    CODEMODE_CONFIG: cwd + '/upstreams.json',
    CODEMODE_CATALOG: cwd + '/.catalog.json',
  },
})
const client = new Client({ name: 't', version: '1' })
await client.connect(transport)

for (const q of ['screenshot desktop window click', 'screenshot', '', 'rust migrate']) {
  const r = await client.callTool({ name: 'search', arguments: { query: q, limit: 4 } })
  const hits = JSON.parse(r.content[0].text)
  console.log(`\n[${q || '(empty)'}] -> ${hits.length} hits`)
  for (const h of hits) console.log('  ', h.tool, '|', h.args.slice(0, 70))
}
await client.close()
