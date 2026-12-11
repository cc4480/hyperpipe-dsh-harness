import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'
const cwd = '/home/celos/.deepai-code/scratch/2026-11-29-ok-i-want-to-clone-b050f7b3/.mcp-cli-bridge/codemode'
const c = new Client({ name: 'p', version: '1' }, { capabilities: {} })
await c.connect(new StdioClientTransport({ command: process.execPath, args: ['server.js'], cwd,
  env: { ...process.env, CODEMODE_CONFIG: cwd + '/upstreams.json', CODEMODE_CATALOG: '/tmp/catalog-java.json' } }))
await c.callTool({ name: 'refresh', arguments: {} }, undefined, { timeout: 300000 })
const run = async (label, code) => {
  const t0 = Date.now()
  try {
    const r = await c.callTool({ name: 'execute', arguments: { code, timeout_ms: 240000 } }, undefined, { timeout: 280000 })
    console.log(`--- ${label} (${Date.now()-t0}ms) ---`, String(r.content?.[0]?.text ?? '').replace(/\s+/g,' ').slice(0, 190))
  } catch (e) { console.log(`--- ${label} FAILED: ${String(e.message).slice(0,120)}`) }
}
await run('img_convert', "return await codemode.call('cli-bridge.img_convert', { input: '/tmp/asset.png', output: '/tmp/out-img/small.jpg', size: '60x40' });")
await run('media_probe', "return await codemode.call('cli-bridge.media_probe', { path: '/tmp/asset.mp4' });")
await run('doc_convert', "return await codemode.call('cli-bridge.doc_convert', { path: '/tmp/asset.txt', format: 'pdf', outdir: '/tmp/out-doc' });")
await run('jadx_decompile', "return await codemode.call('cli-bridge.jadx_decompile', { path: '/home/celos/parrot-ai/playbooks/fixtures/sample.apk', outdir: '/tmp/out-jadx' });")
await c.close()
