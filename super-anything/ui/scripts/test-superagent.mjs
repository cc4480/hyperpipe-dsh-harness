#!/usr/bin/env node
/**
 * Dependency-free smoke test for the Superagent stack (Node 22+).
 *
 * It checks, in order:
 *   1. the bearer token resolves from upstreams.json (never printed),
 *   2. the loopback bridge lists a non-empty tool set (GET /tools),
 *   3. one read-only tool call returns JSON (POST /call),
 *   4. the Studio route /api/superagent answers, or is skipped with its HTTP status,
 *   5. the checkout's package.json exists and matches the version in docs/apps/superagent.md.
 *
 * The bridge and the Studio route are separate layers. A layer that is not ready yet
 * (bridge up without its main Session, Studio route not built, server not running) is
 * reported as SKIP so the test degrades cleanly while other work lands. A layer that
 * answers but answers wrongly is a FAIL and exits non-zero.
 *
 * Usage:
 *   node ui/scripts/test-superagent.mjs [--base <studio-url>] [--bridge <bridge-url>]
 *
 * Defaults: --base http://127.0.0.1:3456  --bridge http://127.0.0.1:9401
 */
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(HERE, '..', '..')
const UPSTREAMS = join(ROOT, '.mcp-cli-bridge', 'codemode', 'upstreams.json')
const SUPERAGENT_REPO = join(ROOT, 'repos', 'superagent')
const DOC = join(ROOT, 'docs', 'apps', 'superagent.md')

const USAGE = 'Usage: node ui/scripts/test-superagent.mjs [--base <studio-url>] [--bridge <bridge-url>]'

let base = 'http://127.0.0.1:3456'
let bridge = 'http://127.0.0.1:9401'

const argv = process.argv.slice(2)
for (let index = 0; index < argv.length; index += 1) {
  const arg = argv[index]
  if (arg === '--help' || arg === '-h') {
    console.log(USAGE)
    process.exit(0)
  }
  const equals = arg.indexOf('=')
  const flag = equals === -1 ? arg : arg.slice(0, equals)
  const inline = equals === -1 ? undefined : arg.slice(equals + 1)
  if (flag !== '--base' && flag !== '--bridge') {
    console.error(`Unknown argument: ${arg}\n${USAGE}`)
    process.exit(2)
  }
  const value = inline ?? argv[++index]
  if (!value) {
    console.error(`${flag} needs a URL\n${USAGE}`)
    process.exit(2)
  }
  if (flag === '--base') base = value
  else bridge = value
}
base = base.replace(/\/+$/, '')
bridge = bridge.replace(/\/+$/, '')

let passed = 0
let failed = 0
let skipped = 0
const pass = message => { passed += 1; console.log(`PASS ${message}`) }
const fail = message => { failed += 1; console.log(`FAIL ${message}`) }
const skip = message => { skipped += 1; console.log(`SKIP ${message}`) }

/** One HTTP request with a timeout; never throws, and decodes JSON when the body is JSON. */
async function http(url, options = {}, timeoutMs = 10_000) {
  try {
    const response = await fetch(url, { ...options, signal: AbortSignal.timeout(timeoutMs) })
    const text = await response.text()
    let body = null
    let nonJson = null
    if (text.length > 0) {
      try { body = JSON.parse(text) } catch { nonJson = text.slice(0, 200) }
    }
    return { response, body, nonJson }
  } catch (error) {
    return { error: error instanceof Error ? error.message : String(error) }
  }
}

/** A short, safe description of a JSON value. */
function summarize(value) {
  if (value === null) return 'null'
  if (Array.isArray(value)) return `array(${value.length})`
  if (typeof value === 'object') {
    const keys = Object.keys(value)
    return `object{${keys.slice(0, 6).join(', ')}${keys.length > 6 ? ', ...' : ''}}`
  }
  if (typeof value === 'string') return `string(${value.length} chars)`
  return `${typeof value} ${String(value)}`
}

/** The bridge token from servers.superagent.env, falling back to the process environment. */
function loadToken() {
  if (!existsSync(UPSTREAMS)) return { error: `missing ${UPSTREAMS}` }
  let config
  try {
    config = JSON.parse(readFileSync(UPSTREAMS, 'utf8'))
  } catch (error) {
    return { error: `cannot parse ${UPSTREAMS}: ${error instanceof Error ? error.message : String(error)}` }
  }
  const entry = config?.servers?.superagent
  if (!entry) return { error: 'no servers.superagent entry in upstreams.json' }
  // upstreams.json holds a ${SUPERAGENT_BRIDGE_TOKEN} reference; the value lives in the
  // environment or the gateway's git-ignored codemode/.env.
  const literal = entry?.env?.SUPERAGENT_BRIDGE_TOKEN
  const fromFile = (() => {
    try {
      const text = readFileSync(join(ROOT, '.mcp-cli-bridge', 'codemode', '.env'), 'utf8')
      const line = text.split(/\r?\n/).reverse().find((l) => /^\s*(?:export\s+)?SUPERAGENT_BRIDGE_TOKEN\s*=/.test(l))
      return line ? line.replace(/^[^=]*=\s*/, '').trim().replace(/^(['"])(.*)\1$/, '$2') : ''
    } catch {
      return ''
    }
  })()
  const token = process.env.SUPERAGENT_BRIDGE_TOKEN || fromFile || (literal && !literal.includes('${') ? literal : '')
  if (!token) return { error: 'no SUPERAGENT_BRIDGE_TOKEN for servers.superagent' }
  return { token }
}

const nodeMajor = Number(process.versions.node.split('.')[0])
if (nodeMajor >= 22) pass(`Node ${process.versions.node}`)
else fail(`Node ${process.versions.node} is too old; Node 22+ is required`)

// 1. Token.
const { token, error: tokenError } = loadToken()
if (tokenError) fail(`bearer token: ${tokenError}`)
else pass('bearer token loaded from .mcp-cli-bridge/codemode/upstreams.json')

// 2. Bridge tool list.
let tools = null
if (!token) {
  skip('bridge GET /tools: no token')
} else {
  const { response, body, error } = await http(`${bridge}/tools`, {
    headers: { authorization: `Bearer ${token}` },
  })
  if (error) {
    fail(`bridge GET /tools unreachable at ${bridge}: ${error}`)
  } else if (response.status === 401) {
    fail('bridge GET /tools rejected the bearer token (HTTP 401)')
  } else if (response.status === 503 && /main Session is not loaded/i.test(body?.error ?? '')) {
    skip('bridge GET /tools: bridge is up but its main Session is not loaded (HTTP 503)')
  } else if (!response.ok) {
    fail(`bridge GET /tools returned HTTP ${response.status}${body?.error ? `: ${body.error}` : ''}`)
  } else if (!Array.isArray(body?.tools)) {
    fail('bridge GET /tools returned no tools array')
  } else if (body.tools.length === 0) {
    fail('bridge GET /tools returned an empty tool list')
  } else {
    tools = body.tools
    const names = tools.map(entry => (typeof entry === 'string' ? entry : entry?.name)).filter(Boolean)
    pass(`bridge GET /tools: ${tools.length} tool(s): ${names.join(', ')}`)
  }
}

// 3. One read-only call through POST /call.
if (!tools) {
  skip('POST /call: no tool list to choose a read-only tool from')
} else {
  const hasRead = tools.some(entry => (typeof entry === 'string' ? entry : entry?.name) === 'orchestrator_read')
  if (!hasRead) {
    fail('POST /call: orchestrator_read is not advertised by the bridge')
  } else {
    const { response, body, nonJson, error } = await http(`${bridge}/call`, {
      method: 'POST',
      headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
      body: JSON.stringify({ name: 'orchestrator_read', args: { resource: 'settings', offset: 0 } }),
    }, 30_000)
    if (error) {
      fail(`POST /call unreachable at ${bridge}: ${error}`)
    } else if (!response.ok) {
      fail(`POST /call orchestrator_read returned HTTP ${response.status}${body?.error ? `: ${body.error}` : ''}`)
    } else if (nonJson !== null) {
      fail('POST /call returned a non-JSON body')
    } else if (body?.ok !== true) {
      fail(`POST /call returned ok=${String(body?.ok)}`)
    } else if (!Object.hasOwn(body, 'value')) {
      fail('POST /call returned no value')
    } else {
      pass(`POST /call orchestrator_read(resource=settings): JSON result ${summarize(body.value)}`)
    }
  }
}

// 4. Studio API surface.
{
  const url = `${base}/api/superagent`
  const { response, body, nonJson, error } = await http(url)
  if (error) {
    skip(`Studio GET /api/superagent: server not reachable at ${base} (${error})`)
  } else if (response.status === 404) {
    skip('Studio GET /api/superagent: route not built yet (HTTP 404)')
  } else if (!response.ok) {
    fail(`Studio GET /api/superagent returned HTTP ${response.status}${body?.error ? `: ${body.error}` : ''}`)
  } else if (nonJson !== null) {
    fail('Studio GET /api/superagent returned a non-JSON body')
  } else if (body?.ok === false) {
    fail(`Studio GET /api/superagent returned ok=false${body?.error ? `: ${body.error}` : ''}`)
  } else {
    pass(`Studio GET /api/superagent: HTTP 200 JSON ${summarize(body)}`)
  }
}

// 5. Checkout package version, cross-checked against the doc.
{
  const packagePath = join(SUPERAGENT_REPO, 'package.json')
  if (!existsSync(packagePath)) {
    fail(`repo package.json missing at ${packagePath}`)
  } else {
    let pkg
    try {
      pkg = JSON.parse(readFileSync(packagePath, 'utf8'))
    } catch (error) {
      pkg = null
      fail(`cannot parse ${packagePath}: ${error instanceof Error ? error.message : String(error)}`)
    }
    if (pkg) {
      if (pkg.name === 'dsh-superagent') pass(`repo package.json: ${pkg.name}@${pkg.version}`)
      else fail(`repo package name is ${String(pkg.name)}, expected dsh-superagent`)

      const doc = existsSync(DOC) ? readFileSync(DOC, 'utf8') : ''
      const documented = doc.match(/Package version:\*\*\s*`([^`]+)`/)
      if (!documented) {
        fail(`${DOC} does not state "**Package version:** \`x.y.z\`"`)
      } else if (documented[1] !== pkg.version) {
        fail(`documented version ${documented[1]} does not match package.json ${pkg.version}`)
      } else {
        pass(`documented version matches package.json (${pkg.version})`)
      }
    }
  }
}

console.log(`\n${passed} passed, ${failed} failed, ${skipped} skipped`)
if (failed > 0) {
  console.error('Smoke test FAILED.')
  process.exitCode = 1
} else {
  console.log('Smoke test passed.')
}
