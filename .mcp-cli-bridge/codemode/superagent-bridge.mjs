#!/usr/bin/env node
/**
 * MCP stdio shim for the dsh-superagent loopback tool bridge.
 *
 * It fetches the bridge's tool names once at startup and registers one MCP tool
 * per name, verbatim, each forwarding its arguments to POST /call. stdout is the
 * MCP channel, so every diagnostic goes to stderr.
 *
 *   SUPERAGENT_BRIDGE_URL    default http://127.0.0.1:9401
 *   SUPERAGENT_BRIDGE_TOKEN  bearer token configured for the bridge
 *
 * If the bridge cannot be read at startup, the shim still starts with zero tools.
 */
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { z } from 'zod'

const BASE = (process.env.SUPERAGENT_BRIDGE_URL || 'http://127.0.0.1:9401').replace(/\/+$/, '')
const TOKEN = process.env.SUPERAGENT_BRIDGE_TOKEN || ''
const STARTUP_TIMEOUT_MS = 5_000
// How long to keep retrying a bridge that is not ready yet (plugin starting,
// or the orchestrator's main Session still loading). Kept below the gateway's
// spawn timeout so MCP startup is not killed first.
const RETRY_DEADLINE_MS = Number(process.env.SUPERAGENT_BRIDGE_RETRY_MS || 40_000)
const CALL_TIMEOUT_MS = 90_000

const log = (...parts) => process.stderr.write(`[superagent-bridge] ${parts.join(' ')}\n`)

/** One bridge request; resolves to the response and its decoded JSON payload. */
async function request(path, { method = 'GET', body, timeoutMs = CALL_TIMEOUT_MS } = {}) {
  const headers = {}
  if (TOKEN) headers.authorization = `Bearer ${TOKEN}`
  if (body !== undefined) headers['content-type'] = 'application/json'
  const response = await fetch(`${BASE}${path}`, {
    method,
    headers,
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    signal: AbortSignal.timeout(timeoutMs),
  })
  let payload
  try { payload = await response.json() } catch {
    throw new Error(`${method} ${path} returned HTTP ${response.status} with a non-JSON body`)
  }
  return { response, payload }
}

/** One bridge read; throws when the bridge is not ready. */
async function listToolsOnce() {
  const { response, payload } = await request('/tools', { timeoutMs: STARTUP_TIMEOUT_MS })
  if (!response.ok) {
    const detail = payload && typeof payload.error === 'string' ? `: ${payload.error}` : ''
    throw new Error(`GET /tools returned HTTP ${response.status}${detail}`)
  }
  if (!payload || !Array.isArray(payload.tools)) throw new Error('GET /tools returned no tools array')
  // Only the orchestrator's own tools: the main Session's scope also carries
  // platform tools (bash, read, skill...) that must not be reachable here.
  const seen = new Set()
  const picked = []
  for (const entry of payload.tools) {
    const tool = typeof entry === 'string' ? { name: entry, description: '', parameters: {} } : entry
    if (!tool || typeof tool.name !== 'string' || !tool.name.startsWith('orchestrator_')) continue
    if (seen.has(tool.name)) continue
    seen.add(tool.name)
    picked.push(tool)
  }
  return picked
}

/**
 * Say the arguments a tool requires, inside its description. The MCP client
 * registers tool schemas as Zod shapes, and a JSON Schema cannot be converted
 * here, so the description is where discovery actually happens.
 */
function describeArguments(schema) {
  const props = schema && typeof schema === 'object' ? (schema.properties || {}) : {}
  const required = new Set((schema && schema.required) || [])
  const parts = Object.entries(props).map(([key, value]) => key + (required.has(key) ? '*' : '') + ':' + String((value && value.type) || 'any'))
  return parts.length === 0 ? '' : ' Arguments: ' + parts.join(', ') + ' (* = required).'
}

/**
 * Read the bridge's tool names, retrying until it answers or the deadline
 * passes. The superagent plugin may still be starting (or waiting for its main
 * Session), so a single attempt would freeze an empty tool list for the whole
 * session; a bounded retry lets a late bridge still be usable.
 */
async function listTools() {
  const started = Date.now()
  let attempt = 0
  for (;;) {
    attempt += 1
    try {
      return await listToolsOnce()
    } catch (error) {
      const why = error instanceof Error ? error.message : String(error)
      const wait = Math.min(4000, 250 * 2 ** Math.min(attempt - 1, 4))
      if (Date.now() - started + wait > RETRY_DEADLINE_MS) {
        log(`could not list tools from ${BASE} after ${attempt} attempt(s) in ${Date.now() - started}ms (${why}); starting with no tools`)
        return []
      }
      log(`bridge not ready (attempt ${attempt}: ${why}); retrying in ${wait}ms`)
      await new Promise(resolve => setTimeout(resolve, wait))
    }
  }
}

const entries = await listTools()
// Declare the tools capability up front: with an empty tool list the server must still answer tools/list.
const server = new McpServer({ name: 'superagent-bridge', version: '0.1.0' }, { capabilities: { tools: {} } })
for (const entry of entries) {
  const name = entry.name
  server.registerTool(name, {
    description: (entry.description || `dsh-superagent orchestrator tool ${name}, forwarded through the loopback bridge.`)
      + describeArguments(entry.parameters),
    // A loose object keeps every argument the model sends: the bridge passes them through to the tool.
    inputSchema: z.looseObject({}),
  }, async args => {
    try {
      const { response, payload } = await request('/call', { method: 'POST', body: { name, args: args ?? {} } })
      if (response.ok && payload && payload.ok === true) {
        return { content: [{ type: 'text', text: JSON.stringify(payload.value) ?? 'null' }] }
      }
      const message = payload && typeof payload.error === 'string'
        ? payload.error
        : `POST /call returned HTTP ${response.status}`
      return { isError: true, content: [{ type: 'text', text: message }] }
    } catch (error) {
      return { isError: true, content: [{ type: 'text', text: `superagent bridge call failed: ${error instanceof Error ? error.message : String(error)}` }] }
    }
  })
}
log(`${entries.length} tool(s) registered from ${BASE}`)
await server.connect(new StdioServerTransport())
