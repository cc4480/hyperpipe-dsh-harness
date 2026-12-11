import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'
import { utimesSync } from 'node:fs'
const cwd = '/home/celos/.deepai-code/scratch/2026-11-29-ok-i-want-to-clone-b050f7b3/.mcp-cli-bridge/codemode'
const c = new Client({ name: 'p', version: '1' }, { capabilities: {} })
await c.connect(new StdioClientTransport({ command: process.execPath, args: ['server.js'], cwd,
  env: { ...process.env, CODEMODE_CONFIG: cwd + '/upstreams.json', CODEMODE_CATALOG: '/tmp/catalog-java.json' } }))
const call = async (n, a, t = 200000) => String((await c.callTool({ name: n, arguments: a }, undefined, { timeout: t })).content?.[0]?.text ?? '')
console.log('TOOLS:', (await c.listTools()).tools.map(t => t.name).join(', '))
console.log('--- status ---'); console.log((await call('status', {})).replace(/\s+/g, ' ').slice(0, 420))
await new Promise(r => setTimeout(r, 30)); utimesSync(cwd + '/upstreams.json', new Date(), new Date())
console.log('--- status after touching config ---'); console.log((await call('status', {})).replace(/\s+/g, ' ').slice(0, 220))
console.log('--- call a binary through the bridge ---'); console.log((await call('execute', { code: "return await codemode.call('binbridge.run_binary', { name: 'ffprobe', args: ['-version'] });", timeout_ms: 60000 })).replace(/\s+/g, ' ').slice(0, 200))
await c.close()
