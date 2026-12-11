import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'

const cwd = '/home/celos/.deepai-code/scratch/2026-11-29-ok-i-want-to-clone-b050f7b3/.mcp-cli-bridge/codemode'
const c = new Client({ name: 'p', version: '1' }, { capabilities: {} })
await c.connect(new StdioClientTransport({
  command: process.execPath,
  args: ['server.js'],
  cwd,
  env: { ...process.env, CODEMODE_CONFIG: cwd + '/upstreams.json', CODEMODE_CATALOG: '/tmp/catalog-java.json' },
}))

const call = async (name, args, timeout = 200000) =>
  String((await c.callTool({ name, arguments: args }, undefined, { timeout })).content?.[0]?.text ?? '')
const run = async (label, code) => {
  const t0 = Date.now()
  try {
    console.log(`--- ${label} (${Date.now() - t0}ms) ---`,
      (await call('execute', { code, timeout_ms: 180000 })).replace(/\s+/g, ' ').slice(0, 240))
  } catch (e) { console.log(`--- ${label} FAILED: ${String(e.message).slice(0, 140)}`) }
}

console.log('REFRESH:', (await call('refresh', {})).replace(/\s+/g, ' ').slice(0, 260))
await run('list_binaries', "return await codemode.call('binbridge.list_binaries', {});")
await run('run_binary ffprobe', "return await codemode.call('binbridge.run_binary', { name: 'ffprobe', args: ['-version'] });")
await run('binary_help jadx', "return await codemode.call('binbridge.binary_help', { name: 'jadx' });")
await run('unknown binary', "return await codemode.call('binbridge.run_binary', { name: 'rm', args: ['-rf', '/tmp/nope'] });")
await c.close()
