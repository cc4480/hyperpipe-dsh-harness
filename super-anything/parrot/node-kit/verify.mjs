#!/usr/bin/env node
/**
 * verify.mjs — prove this checkout is usable.
 *
 * Checks the catalog, then talks to parrot-mcp over stdio (tools/list, search,
 * local run, scope denial). With PARROT_GATEWAY_URL set, it also checks the
 * HTTP gateway's /health and MCP tools/list. Exits non-zero on any failure.
 *
 *   node node-kit/verify.mjs
 *   PARROT_GATEWAY_URL=http://127.0.0.1:8091 \
 *   PARROT_GATEWAY_TOKEN_FILE=~/parrot-ai/run/gateway-token.txt \
 *     node node-kit/verify.mjs
 */
import { spawn } from 'node:child_process'
import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadNativeCatalog } from './gateway/native.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
const CATALOG = process.env.PARROT_CATALOG || resolve(HERE, '..', 'catalog-compact.json')
const GATEWAY = process.env.PARROT_GATEWAY_URL || ''
const TOKEN_FILE = process.env.PARROT_GATEWAY_TOKEN_FILE || ''
const SERVER = resolve(HERE, 'parrot-mcp.mjs')

let failures = 0
function check(name, ok, detail = '') {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  (' + detail + ')' : ''}`)
  if (!ok) failures++
}

let catalog = []
try {
  catalog = loadNativeCatalog(CATALOG)
  const tiers = catalog.reduce((acc, t) => ({ ...acc, [t.tier]: (acc[t.tier] || 0) + 1 }), {})
  check('catalog loads', catalog.length >= 5000, `${catalog.length} binaries`)
  check('tiers present', ['local', 'network', 'destructive', 'gui'].every((t) => tiers[t] > 0), JSON.stringify(tiers))
} catch (error) {
  check('catalog loads', false, error.message)
}

function rpc(requests, timeoutMs = 30000) {
  return new Promise((resolvePromise) => {
    const dir = mkdtempSync(join(tmpdir(), 'parrot-verify-'))
    const child = spawn(process.execPath, [SERVER], {
      env: { ...process.env, PARROT_CATALOG: CATALOG, PARROT_AUDIT_LOG: join(dir, 'audit.log'), PARROT_ENABLE_DESTRUCTIVE: '0' },
      stdio: ['pipe', 'pipe', 'pipe'],
    })
    let out = ''
    let err = ''
    const timer = setTimeout(() => child.kill('SIGKILL'), timeoutMs)
    child.stdout.on('data', (c) => { out += c.toString() })
    child.stderr.on('data', (c) => { err += c.toString() })
    child.on('close', (code) => {
      clearTimeout(timer)
      const replies = {}
      for (const line of out.trim().split('\n')) {
        if (!line.trim()) continue
        try { const m = JSON.parse(line); replies[m.id] = m } catch { /* ignore */ }
      }
      resolvePromise({ code, replies, err })
    })
    child.on('error', (error) => { clearTimeout(timer); resolvePromise({ code: -1, replies: {}, err: String(error) }) })
    for (const r of requests) child.stdin.write(JSON.stringify(r) + '\n')
    child.stdin.end()
  })
}

const req = (id, method, params) => ({ jsonrpc: '2.0', id, method, params })
const call = (id, name, args) => req(id, 'tools/call', { name, arguments: args })
const body = (reply) => JSON.parse(reply.result.content[0].text)

const mcp = await rpc([
  req(1, 'initialize', {}),
  req(2, 'tools/list'),
  call(3, 'search', { query: 'nmap', limit: 1 }),
  call(4, 'run', { name: 'jq', args: ['--version'] }),
  call(5, 'run', { name: 'nmap', args: ['-sn', '8.8.8.8'] }),
])
if (mcp.code === 0) {
  const toolNames = (mcp.replies[2]?.result?.tools || []).map((t) => t.name).sort()
  check('parrot-mcp tools', JSON.stringify(toolNames) === JSON.stringify(['help', 'info', 'run', 'search']), toolNames.join(','))
  const hit = body(mcp.replies[3])
  check('search nmap', hit.tools?.[0]?.name === 'nmap' && hit.tools[0].tier === 'network', hit.tools?.[0]?.path)
  const jq = body(mcp.replies[4])
  check('run jq', jq.exit_code === 0 && /jq-/.test(jq.stdout), jq.stdout?.trim())
  const denied = mcp.replies[5]
  check('scope denial', denied?.result?.isError === true && /ScopeGate/.test(denied.result.content[0].text))
} else {
  check('parrot-mcp starts', false, mcp.err.slice(0, 200))
}

if (GATEWAY) {
  try {
    const health = await fetch(`${GATEWAY}/health`, { signal: AbortSignal.timeout(8000) }).then((r) => r.json())
    check('gateway health', health.ok === true, `${health.catalogTools} tools`)
    if (TOKEN_FILE) {
      const token = readFileSync(TOKEN_FILE, 'utf8').trim()
      const reply = await fetch(`${GATEWAY}/mcp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(req(1, 'tools/list')),
        signal: AbortSignal.timeout(8000),
      }).then((r) => r.json())
      const names = (reply.result?.tools || []).map((t) => t.name)
      check('gateway tools', JSON.stringify(names) === JSON.stringify(['search', 'execute']), names.join(','))
    }
  } catch (error) {
    check('gateway reachable', false, error.message)
  }
}

console.log(failures === 0 ? '\nPASS: parrot-ai is usable' : `\nFAIL: ${failures} checks failed`)
process.exit(failures === 0 ? 0 : 1)
