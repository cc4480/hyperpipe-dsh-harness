/**
 * One-shot catalog refresh against a live-shaped gateway.
 *
 * The watchdog cannot call an MCP tool from shell, so a stale catalog had no
 * automatic repair. This spawns the gateway exactly as DSH does, asks it to
 * refresh, and exits with the result.
 */
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const client = new Client({ name: 'refresh-once', version: '1' }, { capabilities: {} })
await client.connect(new StdioClientTransport({
  command: process.execPath,
  args: [resolve(HERE, 'server.js')],
  cwd: HERE,
  env: {
    ...process.env,
    CODEMODE_CONFIG: resolve(HERE, 'upstreams.json'),
    CODEMODE_CATALOG: resolve(HERE, '.catalog.json'),
  },
}))
try {
  const result = await client.callTool({ name: 'refresh', arguments: {} }, undefined, { timeout: 600000 })
  const text = String(result.content?.[0]?.text ?? '')
  const parsed = JSON.parse(text)
  console.log('refreshed:', parsed.tools, 'tools')
  process.exit(0)
} catch (error) {
  console.error('refresh failed:', String(error?.message ?? error).slice(0, 200))
  process.exit(1)
} finally {
  await client.close().catch(() => {})
}
