/**
 * Binary bridge: the code-mode pattern applied to local executables.
 *
 * MCP servers are attached wholesale and discovered through search/describe/run.
 * This server gives binaries the same treatment: one small surface (list, help,
 * run) over a whitelist manifest, so a new binary costs a manifest entry rather
 * than a hand-written tool wrapper, and everything is reached through the same
 * codemode gateway.
 *
 * Whitelist only: name → absolute path. No shell, no interpolation: arguments
 * are spawned as an array. Output is truncated so one noisy binary cannot flood
 * the model context.
 */
import { readFileSync } from 'node:fs'
import { spawn } from 'node:child_process'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { z } from 'zod'

const HERE = dirname(fileURLToPath(import.meta.url))
const MANIFEST = process.env.BINBRIDGE_MANIFEST || resolve(HERE, 'binaries.json')
const MAX_OUTPUT = Number(process.env.BINBRIDGE_MAX_OUTPUT || 12000)
const DEFAULT_TIMEOUT = Number(process.env.BINBRIDGE_TIMEOUT_MS || 120000)

const log = (...a) => process.stderr.write('[binbridge] ' + a.join(' ') + '\n')

function loadManifest() {
  const raw = JSON.parse(readFileSync(MANIFEST, 'utf8'))
  const byName = new Map()
  for (const entry of raw.binaries || []) {
    if (typeof entry?.name === 'string' && typeof entry?.path === 'string') byName.set(entry.name, entry)
  }
  return byName
}

const binaries = loadManifest()

function truncate(text) {
  if (text.length <= MAX_OUTPUT) return text
  return text.slice(0, MAX_OUTPUT) + `\n--- TRUNCATED (${text.length - MAX_OUTPUT} chars) ---`
}

/** Run one whitelisted binary; never through a shell. */
function runBinary(name, args, timeoutMs) {
  const entry = binaries.get(name)
  if (!entry) throw new Error(`unknown binary '${name}'. Known: ${[...binaries.keys()].join(', ')}`)
  return new Promise((resolvePromise, reject) => {
    const child = spawn(entry.path, args, { stdio: ['ignore', 'pipe', 'pipe'] })
    let stdout = ''
    let stderr = ''
    let settled = false
    const timer = setTimeout(() => {
      if (settled) return
      settled = true
      child.kill('SIGKILL')
      reject(new Error(`${name} exceeded ${timeoutMs}ms and was killed`))
    }, timeoutMs)
    child.stdout.on('data', d => { stdout += d.toString() })
    child.stderr.on('data', d => { stderr += d.toString() })
    child.on('error', error => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      reject(error)
    })
    child.on('close', code => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      resolvePromise({ exit: code ?? -1, stdout: truncate(stdout), stderr: truncate(stderr) })
    })
  })
}

const server = new McpServer({ name: 'binbridge', version: '1.0.0' }, { capabilities: { tools: {} } })

server.registerTool('list_binaries', {
  description: 'List the local executables available through this bridge, with a one-line purpose each.',
  inputSchema: z.looseObject({}),
}, async () => ({
  content: [{ type: 'text', text: JSON.stringify([...binaries.values()].map(({ name, path, description }) => ({ name, path, description })), null, 2) }],
}))

server.registerTool('binary_help', {
  description: 'Show a binary\'s own help text (truncated). Use it before run_binary when the flags are unknown.',
  inputSchema: z.looseObject({ name: z.string() }),
}, async ({ name }) => {
  try {
    let result = await runBinary(name, ['--help'], 20000)
    if (result.exit !== 0 && result.stdout.trim() === '') result = await runBinary(name, ['-h'], 20000)
    return { content: [{ type: 'text', text: truncate(`${result.stdout}\n${result.stderr}`.trim() || `(no help output, exit ${result.exit})`) }] }
  } catch (error) {
    return { isError: true, content: [{ type: 'text', text: String(error?.message ?? error) }] }
  }
})

server.registerTool('run_binary', {
  description: 'Run a whitelisted local binary with an argument array (no shell). Returns exit code, stdout and stderr. Prefer a purpose-built tool when one exists.',
  inputSchema: z.looseObject({
    name: z.string(),
    args: z.array(z.string()).optional(),
    timeoutMs: z.number().optional(),
  }),
}, async ({ name, args, timeoutMs }) => {
  try {
    const result = await runBinary(name, args ?? [], timeoutMs ?? DEFAULT_TIMEOUT)
    return { content: [{ type: 'text', text: JSON.stringify(result) }], ...(result.exit === 0 ? {} : { isError: true }) }
  } catch (error) {
    return { isError: true, content: [{ type: 'text', text: String(error?.message ?? error) }] }
  }
})

log(`manifest ${MANIFEST}: ${binaries.size} binaries`)
await server.connect(new StdioServerTransport())
