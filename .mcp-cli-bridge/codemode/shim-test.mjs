import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'
const c = new Client({ name: 't', version: '1' })
await c.connect(new StdioClientTransport({
  command: process.execPath,
  args: ['superagent-bridge.mjs'],
  cwd: '/home/celos/.deepai-code/scratch/2026-11-29-ok-i-want-to-clone-b050f7b3/.mcp-cli-bridge/codemode',
  env: { ...process.env, SUPERAGENT_BRIDGE_URL: 'http://127.0.0.1:9401', SUPERAGENT_BRIDGE_TOKEN: '079aed00557f790a755c335fbef6992f9435207c44cb99be' },
}))
const { tools } = await c.listTools()
console.log('shim tools:', tools.length)
await c.close()
