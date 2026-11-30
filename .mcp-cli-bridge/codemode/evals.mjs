/**
 * Regression suite for the capability layer.
 *
 * Each check asserts a behaviour that has failed or nearly failed before, so a
 * change that breaks it fails loudly here instead of quietly in a later session.
 * Run: sh ~/Desktop/anything/dsh-evals.sh   (exit code 0 means every assertion held)
 */
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, statSync, writeFileSync, unlinkSync, mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const DESK = '/home/celos/Desktop/anything'
const BRIDGE = resolve(HERE, '..')
// Fast mode is the watchdog's subset: behaviour only, no refresh, no recursion
// into the self-check, no manifest regeneration.
const FAST = process.argv.includes('--fast')
const results = []

async function check(name, fn) {
  const started = Date.now()
  try {
    const detail = await fn()
    const row = { name, ok: true, detail }
    results.push(row)
    console.log(`PASS  ${name.padEnd(52)} ${detail ?? ''}`)
    return row
  } catch (error) {
    const row = { name, ok: false, detail: String(error?.message ?? error).slice(0, 180) }
    results.push(row)
    console.log(`FAIL  ${name.padEnd(52)} ${row.detail}`)
    return row
  } finally {
    if (Date.now() - started > 5000) console.log(`      (slow check: ${Date.now() - started}ms)`)
  }
}
const assert = (condition, message) => { if (!condition) throw new Error(message) }

const client = new Client({ name: 'evals', version: '1' }, { capabilities: {} })
await client.connect(new StdioClientTransport({
  command: process.execPath,
  args: [resolve(HERE, 'server.js')],
  cwd: HERE,
  env: {
    ...process.env,
    CODEMODE_CONFIG: resolve(HERE, 'upstreams.json'),
    CODEMODE_CATALOG: resolve(HERE, '.catalog.json'),
    CODEMODE_TRACE: resolve(HERE, '.calls.jsonl'),
  },
}))

// A throw outside check() used to abort the whole run with no output at all.
// These two helpers keep a dead dependency reportable and guarantee the client
// is closed before exit.
async function safe(label, fn) {
  try {
    return await fn()
  } catch (error) {
    console.log(`FATAL  ${label}: ${String(error?.message ?? error).slice(0, 160)}`)
    await client.close().catch(() => {})
    process.exit(1)
  }
}

const call = async (name, args, timeout = 120000) => {
  const res = await client.callTool({ name, arguments: args }, undefined, { timeout })
  return String(res.content?.[0]?.text ?? '')
}
const callJson = async (name, args, timeout = 120000) => JSON.parse(await call(name, args, timeout))
const exec = (code, timeout = 120000) => callJson('execute', { code, timeout_ms: timeout })

// 1. the gateway's own surface
const tools = (await client.listTools()).tools.map(t => t.name).sort()
await check('tool surface is search/describe/execute/refresh/status', () => {
  assert(JSON.stringify(tools) === JSON.stringify(['describe', 'execute', 'refresh', 'search', 'status']), `got ${tools.join(',')}`)
  return tools.join(',')
})

// Normalize before asserting: a catalog older than its config is legitimately
// stale, so refresh first and then hold the system to the post-refresh rule.
if (!FAST) {
  const pre = await callJson('status', {})
  if (pre.catalog.stale) {
    console.log('note: catalog was stale; refreshing before assertions')
    await call('refresh', {}, 600000)
  }
}

const status = await safe('status', () => callJson('status', {}))
await check('status reports every configured upstream', () => {
  const configured = Object.keys(status.upstreams).length
  assert(configured === status.configured, `upstreams map ${configured} != configured ${status.configured}`)
  assert(status.configured >= 10, `only ${status.configured} upstreams`)
  return `${status.configured} upstreams`
})
await check('catalog is not stale', () => {
  assert(status.catalog.stale === false, 'catalog marked stale')
  return `${status.catalog.tools} tools`
})

await check('no upstream reports an error', () => {
  const bad = Object.entries(status.upstreams).filter(([, v]) => v.lastError)
  assert(bad.length === 0, bad.map(([k, v]) => `${k}: ${v.lastError}`).join('; '))
  return 'clean'
})

// 2. discovery still finds the things we rely on
const hits = await safe('search', async () => JSON.parse(await call('search', { query: 'orchestrator', limit: 10 })))
await check('search returns orchestrator tools', () => {
  assert(hits.some(h => h.tool.startsWith('superagent.orchestrator_')), 'no superagent hits')
  return `${hits.length} hits`
})

// 3. binaries reachable through the bridge
await check('binbridge lists the whitelist', async () => {
  const listed = await exec("return await codemode.call('binbridge.list_binaries', {});")
  const parsed = JSON.parse(listed.result ?? '[]')
  assert(parsed.length >= 16, `only ${parsed.length} binaries`)
  return `${parsed.length} binaries`
})
await check('a whitelisted binary actually runs', async () => {
  const jqRun = await exec("return await codemode.call('binbridge.run_binary', { name: 'jq', args: ['--version'] });")
  const value = JSON.parse(jqRun.result ?? '{}')
  assert(value.exit === 0, `exit ${value.exit}`)
  assert(/jq-1/.test(value.stdout), 'unexpected stdout')
  return value.stdout.trim()
})
await check('a non-whitelisted binary is refused', async () => {
  const refused = await exec("try { await codemode.call('binbridge.run_binary', { name: 'rm', args: ['-rf', '/tmp/x'] }); return 'ALLOWED'; } catch (e) { return 'refused'; }")
  assert(refused.result === 'refused', 'dangerous binary was allowed')
  return 'refused'
})

// 4. the scope gate and external search
await check('external read is refused without an engagement', async () => {
  // Fail-closed is the design: no engagement means no outbound read.
  const verdict = await exec("try { await codemode.call('cli-bridge.searx_search', { query: 'denied' }); return 'ALLOWED'; } catch (e) { return String(e.message || e); }")
  const text = String(verdict.result ?? '')
  assert(text !== 'ALLOWED', 'searx_search ran with no engagement armed')
  assert(/engagement/i.test(text), `expected an engagement refusal, got: ${text.slice(0, 100)}`)
  return 'refused'
})

await check('local SearXNG answers through the gateway', async () => {
  // A read engagement covering the search-engine pseudo-target authorizes this
  // path. Arm it for the duration of the check and remove it again, so the
  // suite proves the gate lets an approved call through without leaving a
  // standing permit behind.
  const dir = resolve(HERE, 'engagements')
  mkdirSync(dir, { recursive: true })
  const file = resolve(dir, 'eval-temp-read.json')
  const engagement = {
    id: 'eval-temp-read',
    approved_by: 'evals',
    purpose: 'temporary read engagement used by the regression suite',
    created_at: new Date().toISOString(),
    expires_at: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
    targets: ['search-engine'],
    allow: { read: true },
  }
  writeFileSync(file, JSON.stringify(engagement, null, 2))
  try {
    let searx
    // A dead backend makes the execute tool itself return non-JSON, so catch at
    // this level and name the expected value instead of leaking a parse error.
    try {
      searx = await exec("return await codemode.call('cli-bridge.searx_search', { query: 'searxng' });")
    } catch (e) {
      throw new Error(`expected JSON {results:[...]} from searx_search, got error: ${String(e?.message ?? e).slice(0, 120)}`)
    }
    let parsed
    try {
      parsed = JSON.parse(searx.result ?? '{}')
    } catch {
      throw new Error(`expected JSON {results:[...]} from searx_search, got "${String(searx.result ?? '').slice(0, 120)}"`)
    }
    assert(Array.isArray(parsed.results) && parsed.results.length > 0, `expected >=1 result, got ${parsed.results?.length ?? 'no results array'}`)
    return `${parsed.results.length} results`
  } finally {
    try { unlinkSync(file) } catch {}
  }
})
await check('superagent bridge returns orchestrator data', async () => {
  const orch = await exec("return await codemode.call('superagent.orchestrator_read', { resource: 'settings' });")
  const parsed = JSON.parse(orch.result ?? '{}')
  assert(parsed.revision !== undefined, 'no revision field')
  return 'settings ok'
})

// 5. the operating system around the gateway
if (!FAST) {
  await check('capability manifest matches the configs', () => {
    const out = execFileSync('node', [resolve(BRIDGE, 'caps.mjs'), 'verify'], { encoding: 'utf8' })
    assert(/^ok:/m.test(out), out.slice(0, 120))
    return out.trim().split('\n').pop().slice(0, 90)
  })
}

if (!FAST) {
  await check('self-check is green', () => {
    try {
      execFileSync('sh', [resolve(DESK, 'dsh-selfcheck.sh'), '--quiet'], { encoding: 'utf8' })
      return 'rc=0'
    } catch (error) {
      throw new Error(String(error.stdout || error.message).slice(0, 160))
    }
  })
}

await check('call trace is being written', () => {
  const file = resolve(HERE, '.calls.jsonl')
  assert(existsSync(file), 'no trace file')
  const age = (Date.now() - statSync(file).mtimeMs) / 1000
  assert(age < 300, `trace is ${Math.round(age)}s old`)
  const lines = readFileSync(file, 'utf8').trim().split('\n').length
  assert(lines > 0, 'trace empty')
  return `${lines} records, ${Math.round(age)}s old`
})

await client.close()

const failed = results.filter(r => !r.ok)
console.log(`\n${results.length - failed.length}/${results.length} passed`)
process.exit(failed.length === 0 ? 0 : 1)
