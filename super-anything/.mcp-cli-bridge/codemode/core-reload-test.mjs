import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'
import { utimesSync } from 'node:fs'
const cwd = '/home/celos/.deepai-code/scratch/2026-11-29-ok-i-want-to-clone-b050f7b3/.mcp-cli-bridge/codemode'
const c = new Client({ name: 'p', version: '1' }, { capabilities: {} })
await c.connect(new StdioClientTransport({ command: process.execPath, args: ['server.js'], cwd,
  env: { ...process.env, CODEMODE_CONFIG: cwd + '/upstreams.json', CODEMODE_CATALOG: '/tmp/catalog-java.json', CODEMODE_STATUS_FILE: '/tmp/core-reload-status.json' } }))
const call = async (n, a, t = 120000) => String((await c.callTool({ name: n, arguments: a }, undefined, { timeout: t })).content?.[0]?.text ?? '')
console.log('tools:', (await c.listTools()).tools.map(t => t.name).join(','))
console.log('status:', (await call('status', {})).match(/"tools": \d+/)?.[0])
utimesSync(cwd + '/core.mjs', new Date(), new Date())
console.log('touched core.mjs, waiting 9s for in-place reload...')
await new Promise(r => setTimeout(r, 9000))
console.log('after reload, status:', (await call('status', {})).match(/"tools": \d+/)?.[0] ?? 'NO RESPONSE')
console.log('after reload, execute:', (await call('execute', { code: "return await codemode.call('binbridge.run_binary', { name: 'jq', args: ['--version'] });", timeout_ms: 30000 })).replace(/\s+/g,' ').slice(0, 110))
await c.close()
