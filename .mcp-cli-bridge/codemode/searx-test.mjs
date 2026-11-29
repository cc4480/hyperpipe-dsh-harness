import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'
const cwd = '/home/celos/.deepai-code/scratch/2026-11-29-ok-i-want-to-clone-b050f7b3/.mcp-cli-bridge/codemode'
const c = new Client({ name: 'p', version: '1' }, { capabilities: {} })
await c.connect(new StdioClientTransport({ command: process.execPath, args: ['server.js'], cwd,
  env: { ...process.env, CODEMODE_CONFIG: cwd + '/upstreams.json', CODEMODE_CATALOG: '/tmp/catalog-java.json' } }))
const ref = await c.callTool({ name: 'refresh', arguments: {} }, undefined, { timeout: 300000 })
console.log('refresh:', String(ref.content?.[0]?.text ?? '').replace(/\s+/g,' ').slice(0,140))
const r = await c.callTool({ name: 'execute', arguments: { code: "return await codemode.call('cli-bridge.searx_search', { query: 'searxng json api' });", timeout_ms: 60000 } }, undefined, { timeout: 90000 })
console.log(String(r.content?.[0]?.text ?? '').replace(/\s+/g,' ').slice(0, 420))
await c.close()
