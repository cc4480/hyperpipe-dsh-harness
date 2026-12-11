import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'
const cwd = '/home/celos/.deepai-code/scratch/2026-11-29-ok-i-want-to-clone-b050f7b3/.mcp-cli-bridge/codemode'
const c = new Client({ name: 'p', version: '1' }, { capabilities: {} })
await c.connect(new StdioClientTransport({ command: process.execPath, args: ['server.js'], cwd,
  env: { ...process.env, CODEMODE_CONFIG: cwd + '/upstreams.json', CODEMODE_CATALOG: cwd + '/.catalog.json' } }))
const run = async (code) => String((await c.callTool({ name: 'execute', arguments: { code, timeout_ms: 120000 } }, undefined, { timeout: 150000 })).content?.[0]?.text ?? '')
console.log('refusal   :', (await run("try { await codemode.call('binbridge.run_binary', { name: 'definitely-not-a-binary' }); return 'ALLOWED'; } catch (e) { return 'threw as expected'; }")).slice(0,120).replace(/\s+/g,' '))
console.log('rizin     :', (await run("return await codemode.call('rea.execute_rizin_command', { path: '/bin/true', command: 'iI' });")).slice(0,220).replace(/\s+/g,' '))
await c.close()
