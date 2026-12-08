#!/usr/bin/env node
/**
 * parrot-mcp — the Parrot OS arsenal as a code-mode upstream.
 *
 * Dependency-free MCP server over stdio. Four tools over the compact catalog:
 *   search(query) -> matching binaries with tier + category
 *   info(name)    -> path, tier, category, description
 *   help(name)    -> the binary's --help output
 *   run(name, args) -> argv-only spawn under the tier + scope gate
 *
 * The safety logic is the gateway's own NativeRunner: destructive/GUI classes
 * are opt-in, active tools must name a target, and every target must be this
 * host or a verified engagement. Every run is hash-chained in the audit log.
 */
import { mkdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { homedir } from 'node:os'

import { loadNativeCatalog, NativeRunner } from './gateway/native.mjs'
import { AuditChain } from './gateway/audit.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
const CATALOG = process.env.PARROT_CATALOG || resolve(HERE, '..', 'catalog-compact.json')
const ENGAGEMENTS = process.env.PARROT_ENGAGEMENTS || ''
const AUDIT = process.env.PARROT_AUDIT_LOG || resolve(
  process.env.XDG_STATE_HOME || join(homedir(), '.local', 'state'),
  'parrot-ai', 'mcp-audit.log',
)
const ENABLE_DESTRUCTIVE = process.env.PARROT_ENABLE_DESTRUCTIVE === '1'
const MAX_RESULT = Number(process.env.PARROT_MAX_OUTPUT || 12000)
const VERSION = '0.1.0'

const log = (...a) => process.stderr.write('[parrot-mcp] ' + a.join(' ') + '\n')

let catalog
try {
  catalog = loadNativeCatalog(CATALOG)
} catch (error) {
  log('cannot load catalog ' + CATALOG + ': ' + error.message)
  process.exit(2)
}
mkdirSync(dirname(AUDIT), { recursive: true })
const runner = new NativeRunner({
  catalog,
  audit: new AuditChain(AUDIT),
  engagementsFile: ENGAGEMENTS,
  enableDestructive: ENABLE_DESTRUCTIVE,
})

const byName = new Map(catalog.map((t) => [t.name, t]))

function cap(text) {
  const s = String(text ?? '')
  return s.length > MAX_RESULT ? s.slice(0, MAX_RESULT) + `\n…[truncated at ${MAX_RESULT} chars]` : s
}

function row(t) {
  return { name: t.name, tier: t.tier, category: t.category, path: t.path, description: t.description }
}

function tokenize(s) {
  return String(s).toLowerCase().split(/[^a-z0-9]+/).filter(Boolean)
}

function search(query, limit) {
  const q = String(query ?? '').toLowerCase().trim()
  const n = Math.min(50, Math.max(1, Number(limit) || 10))
  if (!q) return catalog.slice(0, n).map(row)
  const tokens = tokenize(q)
  const scored = []
  for (const t of catalog) {
    const name = t.name.toLowerCase()
    const segments = name.split(/[._-]+/)
    const category = String(t.category || '').toLowerCase()
    const desc = String(t.description || '').toLowerCase()
    let score = 0
    for (const token of tokens) {
      if (name === token) score += 100
      else if (name.startsWith(token)) score += 60
      else if (name.includes(token)) score += 40
      else if (segments.includes(token)) score += 25
      if (category.includes(token)) score += 10
      if (desc.includes(token)) score += 6
    }
    if (q.includes(' ') && name.includes(q.replace(/\s+/g, '-'))) score += 30
    if (score > 0) scored.push({ t, score })
  }
  scored.sort((a, b) => b.score - a.score || a.t.name.localeCompare(b.t.name))
  return scored.slice(0, n).map(({ t }) => row(t))
}

const TOOLS = [
  {
    name: 'search',
    description: 'Search all Parrot OS binaries by name, category, or purpose. Returns name, safety tier, category, path, and a one-line description. Use before run when the binary name is not obvious.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Words to match, e.g. "port scanner" or "subdomain"' },
        limit: { type: 'number', description: 'Max results (default 10, max 50)' },
      },
      required: ['query'],
    },
  },
  {
    name: 'info',
    description: 'Show one Parrot binary: absolute path, safety tier (local/network/destructive/gui), category, and description. Use to confirm a target before run.',
    inputSchema: {
      type: 'object',
      properties: { name: { type: 'string', description: 'Exact binary name, e.g. nmap' } },
      required: ['name'],
    },
  },
  {
    name: 'help',
    description: 'Run a Parrot binary with --help and return the output (capped). Use when the flags for run are unknown.',
    inputSchema: {
      type: 'object',
      properties: { name: { type: 'string', description: 'Exact binary name' } },
      required: ['name'],
    },
  },
  {
    name: 'run',
    description: 'Run any Parrot OS binary with an argv array (never a shell string). Returns stdout, stderr, exit_code, timed_out. Scope gate: this host is always in scope; any other target needs a verified engagement. Destructive/GUI classes are opt-in.',
    inputSchema: {
      type: 'object',
      properties: {
        name: { type: 'string', description: 'Exact binary name, e.g. nmap' },
        args: { type: 'array', items: { type: 'string' }, description: 'Argument array, e.g. ["-sn","127.0.0.1"]' },
        timeout_ms: { type: 'number', description: 'Optional run budget in ms (default 100000, max 600000).' },
      },
      required: ['name'],
    },
  },
]

async function callTool(name, args) {
  if (name === 'search') {
    const hits = search(args.query, args.limit)
    return { count: hits.length, tools: hits }
  }
  if (name === 'info') {
    const tool = byName.get(String(args.name ?? ''))
    if (!tool) throw new Error(`unknown binary '${args.name}'. Try search first.`)
    return { name: tool.name, path: tool.path, tier: tool.tier, category: tool.category, risk: tool.risk, description: tool.description }
  }
  if (name === 'help') {
    const tool = byName.get(String(args.name ?? ''))
    if (!tool) throw new Error(`unknown binary '${args.name}'. Try search first.`)
    let result = await runner.run(tool.name, ['--help'], 15000)
    let body = [result.stdout, result.stderr].filter(Boolean).join('\n').trim()
    if (!body || result.timed_out) {
      result = await runner.run(tool.name, ['-h'], 15000)
      body = [result.stdout, result.stderr].filter(Boolean).join('\n').trim()
    }
    body = body || '(no help output)'
    return { name: tool.name, exit_code: result.exit_code, help: cap(body) }
  }
  if (name === 'run') {
    const tool = byName.get(String(args.name ?? ''))
    if (!tool) throw new Error(`unknown binary '${args.name}'. Try search first.`)
    if (args.args !== undefined && !Array.isArray(args.args)) throw new Error('args must be an array of strings')
    const argv = (args.args || []).map((a) => {
      if (typeof a !== 'string') throw new Error('every argv item must be a string')
      return a
    })
    const result = await runner.run(tool.name, argv, args.timeout_ms)
    return {
      name: tool.name, tier: tool.tier,
      stdout: cap(result.stdout), stderr: cap(result.stderr),
      exit_code: result.exit_code, timed_out: Boolean(result.timed_out),
    }
  }
  throw new Error(`unknown tool '${name}'`)
}

function text(value, isError = false) {
  const body = typeof value === 'string' ? value : JSON.stringify(value, null, 2)
  return { content: [{ type: 'text', text: body }], ...(isError ? { isError: true } : {}) }
}

function send(message) { process.stdout.write(JSON.stringify(message) + '\n') }
function reply(id, result) { send({ jsonrpc: '2.0', id, result }) }
function fail(id, code, message) { send({ jsonrpc: '2.0', id, error: { code, message } }) }

let pending = 0
let ended = false
const maybeExit = () => { if (ended && pending === 0) process.exit(0) }

async function handle(message) {
  pending++
  try {
    const { id, method, params } = message
    if (method === 'initialize') {
      reply(id, {
        protocolVersion: params?.protocolVersion || '2024-11-05',
        capabilities: { tools: {} },
        serverInfo: { name: 'parrot', version: VERSION },
        instructions: 'Parrot OS arsenal: search, info, help, run. Call run(name, argv) to execute any installed binary; the scope gate applies.',
      })
      return
    }
    if (method === 'notifications/initialized') return
    if (method === 'ping') { reply(id, {}); return }
    if (method === 'tools/list') { reply(id, { tools: TOOLS }); return }
    if (method === 'tools/call') {
      try { reply(id, text(await callTool(params?.name, params?.arguments || {}))) }
      catch (error) { reply(id, text(`ERROR: ${error.message}`, true)) }
      return
    }
    if (id !== undefined) fail(id, -32601, `method not found: ${method}`)
  } finally {
    pending--
    maybeExit()
  }
}

let buffer = ''
process.stdin.on('data', (chunk) => {
  buffer += chunk.toString()
  let index
  while ((index = buffer.indexOf('\n')) >= 0) {
    const line = buffer.slice(0, index).trim()
    buffer = buffer.slice(index + 1)
    if (!line) continue
    let message
    try { message = JSON.parse(line) } catch { log('bad JSON on stdin; ignored'); continue }
    handle(message).catch((error) => {
      log('handler crashed: ' + error.message)
      if (message.id !== undefined) fail(message.id, -32603, error.message)
    })
  }
})

process.stdin.on('end', () => { ended = true; maybeExit() })
log(`ready: ${catalog.length} binaries from ${CATALOG}; destructive=${ENABLE_DESTRUCTIVE}`)
