import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'
const cwd = '/home/celos/.deepai-code/scratch/2026-11-29-ok-i-want-to-clone-b050f7b3/.mcp-cli-bridge/codemode'
const c = new Client({ name: 'p', version: '1' }, { capabilities: {}, requestTimeout: 420000 })
await c.connect(new StdioClientTransport({ command: process.execPath, args: ['server.js'], cwd,
  env: { ...process.env, CODEMODE_CONFIG: cwd + '/upstreams.json', CODEMODE_CATALOG: '/tmp/catalog-java.json' } }))
const run = async (code) => String((await c.callTool({ name: 'execute', arguments: { code, timeout_ms: 300000 } }, undefined, { timeout: 420000 })).content?.[0]?.text ?? '')
for (const [label, code] of [
  ['open', "return await codemode.call('rea.open_binary', { path: '/usr/bin/true' });"],
  ['overview', "return await codemode.call('rea.binary_overview', {});"],
  ['procedures', "return await codemode.call('rea.list_procedures', {});"],
]) {
  const out = await run(code)
  console.log(`--- ${label} ---`)
  console.log(out.replace(/\s+/g, ' ').slice(0, 420))
}
await c.close()
