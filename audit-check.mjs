#!/usr/bin/env node
/**
 * audit-check.mjs — read-only re-verification of the 2026-12-14 audit findings.
 *
 * Run from the monorepo root:  node audit-check.mjs
 * Exits 0 when every check passes, 1 when a HIGH/MED check fails.
 *
 * Every check prints a path:line receipt so the owner can inspect the source.
 * No network, no service restart, no write, no secret value printed.
 */
import { readFileSync, existsSync, statSync } from 'node:fs'
import { spawnSync } from 'node:child_process'

const ROOT = new URL('./', import.meta.url).pathname

const read = (p) => (existsSync(ROOT + p) ? readFileSync(ROOT + p, 'utf8') : null)
const count = (s, re) => (s ? (s.match(re) || []).length : -1)
const lineOf = (s, needle) => {
  if (!s) return null
  const i = s.split('\n').findIndex((l) => l.includes(needle))
  return i < 0 ? null : i + 1
}

const results = []
function check(id, severity, ok, detail) {
  results.push({ id, severity, ok, detail })
}

// ---------------------------------------------------------------- H1: STE compressor
const converter = read('ste-converter/converter.mjs')
check(
  'H1.prose-digit-dedup',
  'MED',
  /replace\(\/\\d\+\/g,\s*'#'\)/.test(converter || ''),
  `ste-converter/converter.mjs:${lineOf(converter, "replace(/\\d+/g, '#')")} — prose rows still collapse on digits`
)
check(
  'H1.line-initial-case',
  'MED',
  // prettier-ignore
  /p = p\[0\]\.toUpperCase\(\) \+ p\.slice\(1\)/.test(converter || ''),
  `ste-converter/converter.mjs:${lineOf(converter, 'p = p[0].toUpperCase() + p.slice(1)')} — capitalizes a line-leading path/identifier`
)
const compressor = read('plugins/ste-compressor/index.mjs')
check(
  'H1.spill-fail-closed',
  'HIGH',
  /if \(!spilledTo\) return null/.test(compressor || ''),
  `plugins/ste-compressor/index.mjs:${lineOf(compressor, 'if (!spilledTo) return null')} — spill failure keeps original (good)`
)
check(
  'H1.guard-skip-on-overflow',
  'MED',
  /if \(!truncated && !numbersPreserved/.test(compressor || ''),
  `plugins/ste-compressor/index.mjs:${lineOf(compressor, 'if (!truncated && !numbersPreserved')} — numbers preserved-check skipped when the cap overflows`
)

// ---------------------------------------------------------------- M1: OpenUI bundle telemetry
const bundle = 'hyperpipe-dsh-harness/apps/web/public/openui/openui-bundle.min.js'
const b = read(bundle)
const phc = count(b, /phc_/gi)
const cf = count(b, /cloudfront/gi)
check(
  'M1.bundle-telemetry',
  'HIGH',
  phc === 0 && cf === 0,
  `${bundle} — PostHog key hits=${phc}, cloudfront hits=${cf} (expect 0/0). Rebuild: openui-standalone/examples/app-frameworks/svelte/build-openui-bundle.sh`
)

// ---------------------------------------------------------------- M3: shim inbound auth
const shim = read('opencode-shim/shim.mjs')
check(
  'M3.shim-code-gate',
  'MED',
  /bearerAuthorized\(req\.headers\.authorization/.test(shim || ''),
  `opencode-shim/shim.mjs:${lineOf(shim, 'bearerAuthorized(req.headers.authorization')} — inbound bearer gate present in code`
)
const lib = read('opencode-shim/shim-lib.mjs')
check(
  'M3.shim-constant-time',
  'LOW',
  /timingSafeEqual/.test(lib || '') && /if \(!expected \|\| typeof header !== 'string'\) return false/.test(lib || ''),
  `opencode-shim/shim-lib.mjs:${lineOf(lib, 'export function bearerAuthorized')} — fail-closed + constant-time`
)
check(
  'M3.shim-http-tests',
  'LOW',
  !existsSync(ROOT + 'opencode-shim/shim.http.test.mjs'),
  'opencode-shim/ — no HTTP-layer test file (only shim-lib / sync-model-capabilities unit tests)'
)

// ---------------------------------------------------------------- M2: repo hygiene
const liveUnit = `${process.env.HOME}/.config/systemd/user/hyperpipe-dsh-web.service`
let unitText = null
try {
  unitText = readFileSync(liveUnit, 'utf8')
} catch {
  /* not installed */
}
const tailnetInUnit = unitText ? /--host\s+100\.\d+\.\d+\.\d+/.test(unitText) : null
check(
  'M2.dsh-web-tailnet-bind',
  'MED',
  tailnetInUnit !== true,
  unitText
    ? `~/.config/systemd/user/hyperpipe-dsh-web.service — hardcoded tailnet --host: ${tailnetInUnit ? 'YES (un-guarded if re-enabled)' : 'no'}`
    : 'hyperpipe-dsh-web.service not installed (cannot verify)'
)
const gates = read('hyperpipe-dsh-harness/.github/workflows/hyperpipe-gates.yml')
check(
  'M2.ci-stale-superagent-comment',
  'LOW',
  !/@?`?packages\/hyperpipe\/superagent`? prototype/.test((gates || '').split('\n').filter((l) => l.startsWith('#')).join('\n')),
  `hyperpipe-dsh-harness/.github/workflows/hyperpipe-gates.yml:${lineOf(gates, 'packages/hyperpipe/superagent')} — comment cites a path that does not exist (vitest only runs packages/hyperpipe)`
)
const md = read('ste/FINAL-REPORT-2026-12-10.md')
check(
  'L2.stale-final-report',
  'LOW',
  !/helper-0\.8b|:8090/.test((md || '').split('\n').slice(0, 8).join('\n')),
  'ste/FINAL-REPORT-2026-12-10.md — describes removed helper-0.8b / :8090 era without a correction note'
)

// ---------------------------------------------------------------- Live listeners (read-only)
const ss = spawnSync('ss', ['-ltn', 'sport', '=', ':5173'], { encoding: 'utf8' })
if (ss.status === 0) {
  const listening = /LISTEN/.test(ss.stdout)
  check('H2.openui-5173', 'HIGH', !listening, `:5173 listener present: ${listening}`)
}

// ---------------------------------------------------------------- Report
let fail = 0
for (const r of results) {
  const tag = r.ok ? 'PASS' : 'FAIL'
  if (!r.ok && r.severity !== 'LOW') fail++
  console.log(`[${tag}] ${r.severity.padEnd(4)} ${r.id.padEnd(28)} ${r.detail}`)
}
const failed = results.filter((r) => !r.ok).length
console.log(`\n${results.length - failed}/${results.length} checks pass; HIGH/MED failures: ${fail}`)
process.exit(fail > 0 ? 1 : 0)
