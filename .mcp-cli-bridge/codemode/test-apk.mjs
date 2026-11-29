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

const APK = '/home/celos/parrot-ai/playbooks/fixtures/sample.apk'
const t0 = Date.now()
try {
  const r = await c.callTool(
    { name: 'execute', arguments: { code: `return await codemode.call('rea-android.inspect_android_package', { path: ${JSON.stringify(APK)} });`, timeout_ms: 250000 } },
    undefined,
    { timeout: 280000 },
  )
  console.log(`--- inspect_android_package (${Date.now() - t0}ms) ---`)
  console.log(String(r.content?.[0]?.text ?? '').replace(/\s+/g, ' ').slice(0, 500))
} catch (error) {
  console.log(`--- failed: ${String(error.message).slice(0, 160)} ---`)
}
await c.close()
