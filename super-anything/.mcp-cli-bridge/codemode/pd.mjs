import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'
const cwd = '/home/celos/.deepai-code/scratch/2026-11-29-ok-i-want-to-clone-b050f7b3/.mcp-cli-bridge/codemode'
const c = new Client({ name: 'p', version: '1' }, { capabilities: {} })
await c.connect(new StdioClientTransport({ command: process.execPath, args: ['server.js'], cwd,
  env: { ...process.env, CODEMODE_CONFIG: cwd + '/upstreams.json', CODEMODE_CATALOG: '/tmp/catalog-java.json' } }))
const r = await c.callTool({ name: 'execute', arguments: { code: "return await codemode.call('cli-bridge.parse_document', { format: 'json', path: '/tmp/text.pdf' });", timeout_ms: 200000 } }, undefined, { timeout: 240000 })
console.log(String(r.content?.[0]?.text ?? '').replace(/\s+/g,' ').slice(0, 420))
await c.close()
