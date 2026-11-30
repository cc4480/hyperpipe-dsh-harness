import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const CWD = resolve(HERE, '..')
const client = new Client({ name: 'scope-live', version: '1' }, { capabilities: {} })
await client.connect(new StdioClientTransport({
  command: process.execPath, args: ['server.js'], cwd: CWD,
  env: { ...process.env, CODEMODE_CONFIG: CWD + '/upstreams.json', CODEMODE_CATALOG: CWD + '/.catalog.json', CODEMODE_SELF_UPDATE: '0' },
}))

async function run(code) {
  const res = await client.callTool({ name: 'execute', arguments: { code, timeout_ms: 60000 } })
  return res.content?.[0]?.text || ''
}

const denied = await run("try { await codemode.call('cli-bridge.scan_ports', { target: '8.8.8.8' }); return 'RAN'; } catch (e) { return e.message; }")
const local = await run("const r = await codemode.call('binbridge.run_binary', { name: 'jq', args: ['--version'] }); return r.exit + ':' + r.stdout.trim();")
console.log(JSON.stringify({ external: denied.slice(0, 160), local: local.slice(0, 80) }, null, 2))
await client.close()
