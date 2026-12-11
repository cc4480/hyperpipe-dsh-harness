import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'

const cwd = '/home/celos/.deepai-code/scratch/2026-11-29-ok-i-want-to-clone-b050f7b3/.mcp-cli-bridge/codemode'
const c = new Client({ name: 'probe', version: '1' })
await c.connect(new StdioClientTransport({
  command: process.execPath,
  args: ['server.js'],
  cwd,
  env: { ...process.env, CODEMODE_CONFIG: cwd + '/upstreams.json', CODEMODE_CATALOG: '/tmp/catalog-java.json' },
}))

const run = (code) => c.callTool({ name: 'execute', arguments: { code } }).then(r => String(r.content?.[0]?.text ?? ''))

console.log('--- refresh ---')
const r = await c.callTool({ name: 'refresh', arguments: {} })
console.log(String(r.content?.[0]?.text ?? '').replace(/\s+/g, ' ').slice(0, 220))

console.log('--- superagent args after schema fix ---')
console.log((await run("const h = await codemode.search('orchestrator_read'); return h.slice(0,2);")).slice(0, 380))

console.log('--- rea with JAVA_HOME=21 ---')
console.log((await run("return await codemode.call('rea.open_binary', { path: '/usr/bin/true' });")).slice(0, 200))
console.log((await run("return await codemode.call('rea.binary_overview', {});")).slice(0, 300))
console.log((await run("return await codemode.call('rea.list_procedures', {});")).slice(0, 300))

await c.close()
