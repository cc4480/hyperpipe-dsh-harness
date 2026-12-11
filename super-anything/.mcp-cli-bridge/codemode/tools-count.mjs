import { readFileSync } from 'node:fs'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'
const cwd = '/home/celos/.deepai-code/scratch/2026-11-29-ok-i-want-to-clone-b050f7b3/.mcp-cli-bridge/codemode'
const c = new Client({ name: 'p', version: '1' })
await c.connect(new StdioClientTransport({ command: process.execPath, args: ['server.js'], cwd, env: { ...process.env, CODEMODE_CONFIG: cwd + '/upstreams.json', CODEMODE_CATALOG: cwd + '/.catalog.json' } }))
const { tools } = await c.listTools()
console.log('tools this MCP server exposes to the agent:', tools.length)
console.log('names:', tools.map(t => t.name).join(', '))
const cat = JSON.parse(readFileSync(cwd + '/.catalog.json', 'utf8'))
let n = 0; for (const v of Object.values(cat.servers)) n += (v.tools || []).length
console.log('catalog entries reachable through execute:', n)
await c.close()
