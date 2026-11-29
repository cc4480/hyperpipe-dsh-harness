import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'

const targets = [
  { name: 'rust-anything', command: process.execPath === '' ? 'node' : '/home/celos/.nvm/versions/node/v22.23.5/bin/node', args: [], cwd: '/x' },
]
const repo = '/home/celos/.deepai-code/scratch/2026-11-29-ok-i-want-to-clone-b050f7b3/repos'
const list = [
  { name: 'rust-anything', command: repo + '/rust-anything/target/release/rust-anything', args: ['mcp'], cwd: repo + '/rust-anything' },
  { name: 'REA-ReverseEngineerAndroid', command: '/home/celos/.nvm/versions/node/v22.23.5/bin/node', args: ['scripts/rea.mjs', 'mcp'], cwd: repo + '/REA-ReverseEngineerAndroid' },
  { name: 'Understand-Anything', command: '/home/celos/.nvm/versions/node/v22.23.5/bin/node', args: ['understand-anything-plugin/packages/mcp/bin/understand-anything-mcp.mjs'], cwd: repo + '/Understand-Anything' },
]

for (const t of list) {
  const started = Date.now()
  try {
    const client = new Client({ name: 'probe', version: '1' })
    await client.connect(new StdioClientTransport({ command: t.command, args: t.args, cwd: t.cwd, env: { ...process.env } }))
    const { tools } = await client.listTools()
    console.log(`${t.name}: OK ${tools.length} tools in ${Date.now() - started}ms -> ${tools.slice(0, 6).map(x => x.name).join(', ')}`)
    await client.close()
  } catch (e) {
    console.log(`${t.name}: FAIL ${Date.now() - started}ms -> ${String(e.message).slice(0, 160)}`)
  }
}
