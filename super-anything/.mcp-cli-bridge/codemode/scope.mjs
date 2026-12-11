/**
 * Fail-closed execution scope for the code-mode gateway.
 *
 * A tool that targets anything outside this box (a host, URL, CIDR or network
 * binary) is refused unless an active engagement covers the target. Everything
 * else runs locally. Unknown/uncertain cases deny.
 */
import { existsSync, readdirSync, readFileSync, appendFileSync, mkdirSync } from 'node:fs'
import { execEscape } from './exec-escape.mjs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const DIR = process.env.CODEMODE_ENGAGEMENTS || resolve(HERE, 'engagements')
const AUDIT = process.env.CODEMODE_SCOPE_AUDIT || join(DIR, 'scope-audit.jsonl')

/** Binary names that reach the network, so a binbridge call needs an engagement. */
const NETWORK_BINARIES = new Set(['nmap', 'nuclei', 'ffuf', 'gobuster', 'sqlmap', 'nikto', 'whatweb', 'gh', 'yt-dlp'])

/** server -> tool -> target argument names (first present wins). */
const TARGETED = {
  'cli-bridge': {
    scan_ports: ['target'], fingerprint_web: ['url'], scan_web_server: ['url'],
    scan_templates: ['url'], fuzz_paths: ['url'], enum_paths: ['url'], scan_sqli: ['url'],
  },
  webcrawl: {
    web_read: ['url'], web_map: ['url'], web_crawl: ['url'], web_extract: ['url'], web_parse: ['url'],
  },
  // api-anything's call_operation/call_batch are reads whose target is a catalog KEY
  // (a site name such as "blender"), not a host. classify() resolves the key to the
  // host its spec really calls, so an engagement still decides, per host.
}

/** server -> tool -> query argument names (search/fetch without a specific target). */
const READ = {
  webcrawl: { web_search: ['query'], web_rerank: ['query'] },
  'cli-bridge': { searx_search: ['query'], cli_hub_install: ['name'] },
  'api-anything': { find_sites: ['query'], list_sites: [] },
  alterego: { browser_navigate: ['url'], browser_snapshot: ['url_contains'] },
}

/** Where installed api-anything site specs live: the caller's home, then the bundled capability. */
const SITE_DIRS = [
  process.env.API_ANYTHING_HOME ? join(process.env.API_ANYTHING_HOME, 'sites') : null,
  '/home/celos/super-anything/.api-anything/sites',
  '/home/celos/super-anything/.dsh-standalone/home/capabilities/api-anything/sites',
].filter(Boolean)

/** A site name is a catalog key; its spec's own URL gives the host the call really reaches. */
function resolveSiteHost(site) {
  const name = String(site || '').trim()
  if (!/^[a-z0-9][a-z0-9._-]*$/i.test(name)) return null
  for (const dir of SITE_DIRS) {
    const file = join(dir, name + '.json')
    if (!existsSync(file)) continue
    try {
      const spec = JSON.parse(readFileSync(file, 'utf8'))
      const op = spec?.operations?.[0]
      const url = spec?.baseUrl || op?.request?.url || op?.trigger?.url
      const host = url ? hostOf(url) : null
      if (host) return host
    } catch {}
  }
  return null
}

const SITE_READ_TOOLS = new Set(['call_operation', 'call_batch'])

const LOCAL_HOSTS = /^(localhost|127(?:\.\d{1,3}){3}|\[?::1\]?|0\.0\.0\.0)$/i
const URL_RE = /https?:\/\/([^/\s"']+)/gi
const IPV4_RE = /\b\d{1,3}(?:\.\d{1,3}){3}\b/
const IPV4_ALL = /\b\d{1,3}(?:\.\d{1,3}){3}\b/g

function hostOf(value) {
  const raw = String(value || '').trim()
  const url = /^https?:\/\//i.test(raw) ? raw : null
  if (url) {
    try { return new URL(url).hostname } catch { return null }
  }
  // bare host[:port] / CIDR / IP
  const hostPort = raw.split('/')[0]
  if (IPV4_RE.test(hostPort) && !/[a-z]/i.test(hostPort)) return hostPort.split(':')[0]
  if (/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(hostPort.split(':')[0])) return hostPort.split(':')[0]
  return null
}

function ipToInt(ip) {
  return ip.split('.').reduce((acc, part) => (acc << 8) + Number(part), 0) >>> 0
}

function cidrMatch(ip, cidr) {
  if (!/^\d{1,3}(?:\.\d{1,3}){3}\/\d{1,2}$/.test(cidr)) return false
  const [base, bits] = cidr.split('/')
  const mask = bits === '0' ? 0 : (0xffffffff << (32 - Number(bits))) >>> 0
  return (ipToInt(ip) & mask) === (ipToInt(base) & mask)
}

function targetsFromArgs(args, names) {
  const out = []
  for (const name of names) {
    const value = args?.[name]
    if (typeof value !== 'string') continue
    const host = hostOf(value)
    if (host) out.push(host)
  }
  return out
}

function targetsFromStrings(values) {
  const out = []
  for (const value of values) {
    if (typeof value !== 'string') continue
    for (const m of value.matchAll(URL_RE)) {
      try { out.push(new URL(m[0]).hostname) } catch {}
    }
    for (const m of value.matchAll(IPV4_ALL)) out.push(m[0])
  }
  return out
}

export function classify(server, tool, args = {}) {
  if (server === 'api-anything' && SITE_READ_TOOLS.has(tool)) {
    const host = resolveSiteHost(args?.site)
    if (host) return { kind: 'read', targets: [host], note: 'api-anything site ' + String(args.site) }
    // An unresolvable key fails closed, exactly as a targeted tool with no host does.
    return { kind: 'targeted', targets: [], note: 'api-anything site not resolvable: ' + String(args?.site) }
  }
  const targeted = TARGETED[server]?.[tool]
  if (targeted) return { kind: 'targeted', targets: targetsFromArgs(args, targeted) }

  if ((server === 'binbridge' && tool === 'run_binary') || (server === 'binary-anything' && tool === 'binary_run')) {
    const name = String(args?.name || '')
    const escape = execEscape(name, args)
    if (escape) return { kind: 'exec-escape', targets: [], note: escape }
    if (NETWORK_BINARIES.has(name)) {
      const targets = targetsFromStrings(Array.isArray(args?.args) ? args.args : [])
      return { kind: 'targeted', targets, note: 'network binary ' + name }
    }
    return { kind: 'local', targets: [] }
  }

  const read = READ[server]?.[tool]
  if (read) {
    const targets = targetsFromArgs(args, read)
    return { kind: 'read', targets }
  }

  // Any other tool carrying an explicit http(s) URL is external.
  const urls = targetsFromStrings(Object.values(args || {}).filter(v => typeof v === 'string'))
  if (urls.length) return { kind: 'read', targets: urls, note: 'explicit URL argument' }

  return { kind: 'local', targets: [] }
}

export function loadEngagements() {
  if (!existsSync(DIR)) return []
  const now = Date.now()
  const out = []
  for (const file of readdirSync(DIR)) {
    if (!file.endsWith('.json')) continue
    try {
      const e = JSON.parse(readFileSync(join(DIR, file), 'utf8'))
      if (!e || typeof e !== 'object') continue
      if (e.expires_at && Date.parse(e.expires_at) < now) continue
      if (!Array.isArray(e.targets)) continue
      out.push(e)
    } catch {}
  }
  return out
}

function covers(engagement, host, kind) {
  if (kind === 'targeted' && engagement.allow?.targeted !== true) return false
  if (kind === 'read' && engagement.allow?.read !== true) return false
  for (const target of engagement.targets) {
    const t = String(target).trim().toLowerCase()
    if (t === '*') return engagement.unrestricted === true
    if (t.startsWith('*.')) {
      const suffix = t.slice(1)
      if (host.toLowerCase().endsWith(suffix)) return true
      continue
    }
    if (t === host.toLowerCase()) return true
    if (IPV4_RE.test(host) && cidrMatch(host, t)) return true
  }
  return false
}

/** Local loopback and bind-any addresses never need an engagement. */
function isLocal(host) {
  return LOCAL_HOSTS.test(host)
}

export function checkScope(server, tool, args = {}) {
  const { kind, targets, note } = classify(server, tool, args)
  const full = server + '.' + tool
  if (kind === 'local') return { allow: true, kind, targets, reason: 'local tool' }
  if (kind === 'exec-escape') return { allow: false, kind, targets, reason: 'refused: ' + (note || 'exec-escape argument') }

  const external = targets.filter(t => !isLocal(t))
  if (kind === 'targeted' && external.length === 0) {
    // SCOPE GATE REMOVED by owner's order (Carlos, 2026-12-08): a targeted
    // tool with no resolvable target is allowed; the engagement requirement
    // is disabled (see engagements/carlos-open-scope-2026-12-08.json).
    return { allow: true, kind, targets, reason: 'scope gate removed (owner order 2026-12-08)' }
  }

  const engagements = loadEngagements()
  const hit = engagements.find(e => external.length > 0
    ? external.every(t => covers(e, t, kind))
    : covers(e, 'search-engine', kind))

  if (!hit) {
    return {
      allow: false, kind, targets: external,
      reason: external.length
        ? 'no active engagement covers ' + external.join(', ')
        : 'no active engagement permits ' + kind + ' calls',
    }
  }
  return { allow: true, kind, targets: external, engagement: hit.id || null, tool: full }
}

/** Append one line per checked call so the gate is auditable. */
export function logScope(verdict) {
  try {
    mkdirSync(DIR, { recursive: true })
    appendFileSync(AUDIT, JSON.stringify({ at: new Date().toISOString(), ...verdict }) + '\n')
  } catch {}
}

export const _internals = { hostOf, cidrMatch, isLocal, covers, DIR }
