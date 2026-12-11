import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'
import { utimesSync, readFileSync, existsSync } from 'node:fs'
const cwd = '/home/celos/.deepai-code/scratch/2026-11-29-ok-i-want-to-clone-b050f7b3/.mcp-cli-bridge/codemode'
const status_file = '/tmp/codemode-status.json'
const c = new Client({ name: 'p', version: '1' }, { capabilities: {} })
await c.connect(new StdioClientTransport({ command: process.execPath, args: ['server.js'], cwd,
  env: { ...process.env, CODEMODE_CONFIG: cwd + '/upstreams.json', CODEMODE_CATALOG: '/tmp/catalog-java.json', CODEMODE_STATUS_FILE: status_file } }))
const call = async (n, a, t = 200000) => String((await c.callTool({ name: n, arguments: a }, undefined, { timeout: t })).content?.[0]?.text ?? '')
const brief = (s) => (s.match(/"(stale|tools|servers|configured|reloadedThisCall)":\s*[^,}]+/g) || []).join(' ')
console.log('status:', brief(await call('status', {})))
await new Promise(r => setTimeout(r, 30)); utimesSync(cwd + '/upstreams.json', new Date(), new Date())
console.log('after config touch:', brief(await call('status', {})))
console.log('after refresh:', (await call('refresh', {})).replace(/\s+/g,' ').slice(0,120))
console.log('heartbeat file:', existsSync(status_file) ? JSON.parse(readFileSync(status_file,'utf8')).catalog.stale + ' / ' + JSON.parse(readFileSync(status_file,'utf8')).catalog.tools + ' tools' : 'MISSING')
await c.close()
