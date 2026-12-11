#!/usr/bin/env node
/**
 * Binary Anything — code-mode for local executables.
 *
 * Dependency-free MCP server over stdio (newline-delimited JSON-RPC 2.0).
 * The surface is deliberately tiny: list, info, help, run. Every executable
 * comes from binaries.json; arguments are arrays, never shell strings.
 */
import { readFileSync } from 'node:fs'
import { dirname, resolve, isAbsolute } from 'node:path'
import { fileURLToPath } from 'node:url'
import { statSync } from 'node:fs'
import { runBinary } from './run.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
const REPO = resolve(HERE, '..')
const MANIFEST = process.env.BINARY_ANYTHING_MANIFEST || resolve(REPO, 'binaries.json')
const MAX_OUTPUT = Number(process.env.BINARY_ANYTHING_MAX_OUTPUT || 12000)
const DEFAULT_TIMEOUT = Number(process.env.BINARY_ANYTHING_TIMEOUT_MS || 120000)
const VERSION = '0.1.0'

const log = (...a) => process.stderr.write('[binary-anything] ' + a.join(' ') + '\n')

function loadManifest() {
  const raw = JSON.parse(readFileSync(MANIFEST, 'utf8'))
  const byName = new Map()
  for (const entry of raw.binaries || []) {
    if (typeof entry?.name !== 'string') continue
    if (!Array.isArray(entry?.command) || entry.command.length === 0) continue
    const command = entry.command.map((part) =>
      part === '${NODE}' ? process.execPath : String(part))
    byName.set(entry.name, { ...entry, command })
  }
  return byName
}

const binaries = loadManifest()

const TOOLS = [
  {
    name: 'binary_list',
    description: 'List every whitelisted binary: name, description, tags. Optional tag filter and name/description query.',
    inputSchema: {
      type: 'object',
      properties: {
        tag: { type: 'string', description: 'Only entries carrying this tag.' },
        query: { type: 'string', description: 'Substring match on name or description.' },
      },
    },
  },
  {
    name: 'binary_info',
    description: 'Show one binary\'s manifest entry: command, description, tags, help argv.',
    inputSchema: {
      type: 'object',
      properties: { name: { type: 'string', description: 'Binary name.' } },
      required: ['name'],
    },
  },
  {
    name: 'binary_help',
    description: 'Run the binary\'s help argv and return its output (capped). Use before binary_run when flags are unknown.',
    inputSchema: {
      type: 'object',
      properties: {
        name: { type: 'string', description: 'Binary name.' },
        timeout_ms: { type: 'number', description: 'Default 15000.' },
      },
      required: ['name'],
    },
  },
  {
    name: 'binary_run',
    description: 'Run a whitelisted binary with an argument array (no shell). Returns exit, stdout, stderr, timed_out, duration_ms, truncated.',
    inputSchema: {
      type: 'object',
      properties: {
        name: { type: 'string', description: 'Binary name.' },
        args: { type: 'array', items: { type: 'string' }, description: 'Argument array.' },
        stdin: { type: 'string', description: 'Optional stdin text.' },
        cwd: { type: 'string', description: 'Optional working directory (must exist).' },
        timeout_ms: { type: 'number', description: 'Default 120000, max 600000.' },
      },
      required: ['name'],
    },
  },
]

function entryFor(name) {
  const entry = binaries.get(name)
  if (!entry) {
    throw new Error(`unknown binary '${name}'. Known: ${[...binaries.keys()].join(', ')}`)
  }
  return entry
}

function text(value, isError = false) {
  const body = typeof value === 'string' ? value : JSON.stringify(value, null, 2)
  return { content: [{ type: 'text', text: body }], ...(isError ? { isError: true } : {}) }
}

async function callTool(name, args) {
  if (name === 'binary_list') {
    const tag = typeof args.tag === 'string' ? args.tag : ''
    const query = typeof args.query === 'string' ? args.query.toLowerCase() : ''
    const out = []
    for (const [key, entry] of binaries) {
      const tags = Array.isArray(entry.tags) ? entry.tags : []
      if (tag && !tags.includes(tag)) continue
      if (query && !(`${key} ${entry.description || ''}`.toLowerCase().includes(query))) continue
      out.push({ name: key, description: entry.description || '', tags })
    }
    return text({ count: out.length, binaries: out })
  }

  if (name === 'binary_info') {
    const entry = entryFor(args.name)
    return text({
      name: entry.name,
      command: entry.command,
      description: entry.description || '',
      tags: entry.tags || [],
      help: entry.help || ['--help'],
    })
  }

  if (name === 'binary_help') {
    const entry = entryFor(args.name)
    const timeoutMs = clampTimeout(args.timeout_ms, 15000)
    const result = await runBinary(
      entry.command, entry.help || ['--help'],
      { timeoutMs, maxOutput: 8000 })
    const body = result.timed_out
      ? `HELP TIMED OUT after ${timeoutMs}ms`
      : [result.stdout, result.stderr].filter(Boolean).join('\n').trim() || '(no help output)'
    return text(body, Boolean(result.timed_out))
  }

  if (name === 'binary_run') {
    const entry = entryFor(args.name)
    if (args.args !== undefined && !Array.isArray(args.args)) {
      throw new Error('args must be an array of strings')
    }
    const argv = (args.args || []).map((a) => {
      if (typeof a !== 'string') throw new Error('every argv item must be a string')
      return a
    })
    let cwd = null
    if (args.cwd) {
      cwd = isAbsolute(args.cwd) ? args.cwd : resolve(process.cwd(), args.cwd)
      const st = statSync(cwd, { throwIfNoEntry: false })
      if (!st || !st.isDirectory()) throw new Error(`cwd is not a directory: ${cwd}`)
    }
    const result = await runBinary(entry.command, argv, {
      timeoutMs: clampTimeout(args.timeout_ms, DEFAULT_TIMEOUT),
      stdin: typeof args.stdin === 'string' ? args.stdin : null,
      cwd,
      maxOutput: MAX_OUTPUT,
    })
    return text({ name: entry.name, ...result })
  }

  throw new Error(`unknown tool '${name}'`)
}

function clampTimeout(value, fallback) {
  const n = Number(value)
  if (!Number.isFinite(n) || n <= 0) return fallback
  return Math.min(Math.max(Math.trunc(n), 1000), 600000)
}

// --- JSON-RPC over stdio ------------------------------------------------

function send(message) {
  process.stdout.write(JSON.stringify(message) + '\n')
}

function reply(id, result) {
  send({ jsonrpc: '2.0', id, result })
}

function fail(id, code, message) {
  send({ jsonrpc: '2.0', id, error: { code, message } })
}

async function handle(message) {
  const { id, method, params } = message
  if (method === 'initialize') {
    reply(id, {
      protocolVersion: params?.protocolVersion || '2024-11-05',
      capabilities: { tools: {} },
      serverInfo: { name: 'binary-anything', version: VERSION },
    })
    return
  }
  if (method === 'notifications/initialized') return
  if (method === 'ping') { reply(id, {}); return }
  if (method === 'tools/list') { reply(id, { tools: TOOLS }); return }
  if (method === 'tools/call') {
    try {
      reply(id, await callTool(params?.name, params?.arguments || {}))
    } catch (err) {
      reply(id, text(`ERROR: ${err.message}`, true))
    }
    return
  }
  if (id !== undefined) fail(id, -32601, `method not found: ${method}`)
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
    try {
      message = JSON.parse(line)
    } catch {
      log('bad JSON on stdin; ignored')
      continue
    }
    handle(message).catch((err) => {
      log('handler crashed: ' + err.message)
      if (message.id !== undefined) fail(message.id, -32603, err.message)
    })
  }
})

process.stdin.on('end', () => process.exit(0))
log(`ready: ${binaries.size} binaries from ${MANIFEST}`)
