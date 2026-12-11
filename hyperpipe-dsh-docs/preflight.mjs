#!/usr/bin/env node
/**
 * HyperPipe pre-session check for the native, code-mode dsh setup.
 * Verifies, without an API key and without booting a session:
 *   1. the composed `web` profile has the tool-binaries row, defaults sessions to
 *      the `ptc` (code mode) preset, has the PTC registry in that preset, and
 *      contains no MCP client rows (no separate servers);
 *   2. the binary manifest resolves (absolute paths, executables present, unique tool names);
 *   3. every binary launches (version/help probe exits within 20 s);
 *   4. the scope gate refuses an outside host and admits this machine;
 *   5. the plugin's unit tests pass;
 *   6. the `superagent` profile composes with its plugins on, every preset in code mode, no MCP servers, and its preset and runtime tests pass.
 * Exit 0 when all pass, 1 otherwise; report at preflight-report.json.
 * Run with the repo's tsx: node --import tsx/esm preflight.mjs (start-dsh.sh does this).
 */
import { spawnSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'

const HERE = dirname(fileURLToPath(import.meta.url))
const REPO = resolve(HERE, 'deepseek-harness')
const require = createRequire(resolve(REPO, 'package.json'))
const yaml = require('js-yaml')
const plugin = await import(resolve(REPO, 'packages/hyperpipe/tool-binaries/src/index.ts'))

// Version probes per binary; anything else gets --version.
const PROBE = {
  ffprobe: ['-version'], ffmpeg: ['-version'], convert: ['-version'], nuclei: ['-version'],
  nikto: ['-Version'], gobuster: ['version'], ffuf: ['-V'], soffice: ['--version'], skarn: ['--help'], 'dsh-superagent': ['--help'],
}

const checks = []
const record = (name, ok, detail = '') => {
  checks.push({ name, ok, detail })
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  — ' + detail : ''}`)
}

// 1. Composition.
const dump = spawnSync(process.execPath, ['--import', 'tsx/esm', 'apps/cli/src/bin.ts', '--profile', 'web', '--dump-config'],
  { cwd: REPO, encoding: 'utf8', timeout: 180_000, maxBuffer: 64 * 1024 * 1024 })
let rows = []
try {
  // dsh configs use `!!js expr`; keep the expression text, never evaluate it here.
  const JsTag = new yaml.Type('tag:yaml.org,2002:js', { kind: 'scalar', construct: data => ({ js: String(data) }) })
  rows = yaml.load(dump.stdout, { schema: yaml.DEFAULT_SCHEMA.extend([JsTag]) }) ?? []
  record('profile composes', dump.status === 0 && Array.isArray(rows), `${rows.length} rows`)
} catch (error) {
  record('profile composes', false, String(error.message).slice(0, 160))
}
const byId = new Map(rows.filter(r => r && r.id).map(r => [r.id, r]))
const binariesRow = byId.get('tool-binaries')
record('tool-binaries row', Boolean(binariesRow) && !binariesRow.disabled, binariesRow ? `${binariesRow.config?.binaries?.length ?? 0} binaries` : 'missing')
record('default preset is ptc (code mode)', byId.get('agent-preset-registry')?.config?.default === 'ptc', String(byId.get('agent-preset-registry')?.config?.default))
// Every mode: same tools, code mode, creator tools; only the persona differs.
const presets = rows.filter(r => r?.name === '@deepseek-ai/dsh-agent-preset' && !r.disabled)
const toolSet = r => JSON.stringify((r.config?.plugins ?? []).filter(p => p.id !== 'persona').map(p => [p.id, p.name, Boolean(p.disabled)]))
const reference = presets[0] ? toolSet(presets[0]) : ''
for (const r of presets) {
  const plugins = r.config?.plugins ?? []
  const has = name => plugins.some(p => p.name === name && !p.disabled)
  const same = toolSet(r) === reference
  record(`mode ${r.config?.id}`, same && has('@deepseek-ai/dsh-tool-registry-ptc') && has('@deepseek-ai/dsh-tool-cordis'),
    `${plugins.length} rows${same ? ', same tools as every mode' : ', TOOLS DIFFER'}; code mode ${has('@deepseek-ai/dsh-tool-registry-ptc') ? 'on' : 'OFF'}; creator tools ${has('@deepseek-ai/dsh-tool-cordis') ? 'on' : 'OFF'}`)
}
const mcpRows = rows.filter(r => r?.name === '@deepseek-ai/dsh-mcp-client' && !r.disabled).map(r => r.id)
record('no separate MCP servers', mcpRows.length === 0, mcpRows.join(', ') || 'none')

// 1b. The superagent profile: its plugins on, every preset (its worker and router included) in code mode, no MCP servers.
const saDump = spawnSync(process.execPath, ['--import', 'tsx/esm', 'apps/cli/src/bin.ts', '--profile', 'superagent', '--dump-config'],
  { cwd: REPO, encoding: 'utf8', timeout: 180_000, maxBuffer: 64 * 1024 * 1024 })
let saRows = []
try {
  const JsTag = new yaml.Type('tag:yaml.org,2002:js', { kind: 'scalar', construct: data => ({ js: String(data) }) })
  saRows = yaml.load(saDump.stdout, { schema: yaml.DEFAULT_SCHEMA.extend([JsTag]) }) ?? []
  record('superagent profile composes', saDump.status === 0 && Array.isArray(saRows), `${saRows.length} rows`)
} catch (error) {
  record('superagent profile composes', false, String(error.message).slice(0, 160))
}
const saById = new Map(saRows.filter(r => r && r.id).map(r => [r.id, r]))
for (const id of ['dsh-superagent', 'dsh-superagent-github', 'tool-binaries']) {
  record(`superagent ${id}`, Boolean(saById.get(id)) && !saById.get(id).disabled)
}
const saPresets = saRows.filter(r => r?.name === '@deepseek-ai/dsh-agent-preset' && !r.disabled)
const noCodeMode = saPresets.filter(r => !(r.config?.plugins ?? []).some(p => p.name === '@deepseek-ai/dsh-tool-registry-ptc' && !p.disabled)).map(r => r.config?.id)
record('superagent presets all code mode', saPresets.length > 0 && noCodeMode.length === 0, noCodeMode.length ? `missing: ${noCodeMode.join(', ')}` : saPresets.map(r => r.config?.id).join(', '))
const saMcp = saRows.filter(r => r?.name === '@deepseek-ai/dsh-mcp-client' && !r.disabled).map(r => r.id)
record('superagent has no MCP servers', saMcp.length === 0, saMcp.join(', ') || 'none')

// 2. Manifest.
let resolved
try {
  resolved = plugin.resolveConfig(binariesRow?.config ?? { binaries: [] })
  record('manifest resolves', resolved.binaries.length > 0, resolved.binaries.map(b => plugin.toolNameFor(b.name)).join(', '))
} catch (error) {
  record('manifest resolves', false, error.message)
}

// 3. Every binary launches.
for (const entry of resolved?.binaries ?? []) {
  const args = PROBE[entry.name] ?? ['--version']
  const r = spawnSync(entry.path, args, { encoding: 'utf8', timeout: 20_000, stdio: ['ignore', 'pipe', 'pipe'] })
  const first = `${r.stdout ?? ''}${r.stderr ?? ''}`.trim().split('\n')[0] ?? ''
  record(`  launch ${entry.name}`, !r.error && r.signal === null, r.error ? r.error.message : first.slice(0, 90))
}

// 4. Scope gate.
record('scope gate refuses outside host', plugin.deniedTargets(['-sn', '8.8.8.8'], resolved?.allowedTargets ?? []).length === 1)
record('scope gate admits this machine', plugin.deniedTargets(['-sn', '127.0.0.1'], resolved?.allowedTargets ?? []).length === 0)

// 5. Plugin tests.
const tests = spawnSync(process.execPath, [resolve(REPO, 'node_modules/vitest/vitest.mjs'), 'run', 'packages/hyperpipe/tool-binaries'],
  { cwd: REPO, encoding: 'utf8', timeout: 180_000 })
const summary = (tests.stdout.match(/Tests\s+[^\n]+/) ?? ['no summary'])[0].replace(/\s+/g, ' ')
record('plugin unit tests', tests.status === 0, summary)
const saTests = spawnSync(process.execPath, [resolve(REPO, 'node_modules/vitest/vitest.mjs'), 'run', 'tests/bundle-patch.spec.ts', 'tests/runtime.spec.ts'],
  { cwd: resolve(REPO, 'packages/hyperpipe/superagent'), encoding: 'utf8', timeout: 300_000 })
record('superagent preset and runtime tests', saTests.status === 0, (saTests.stdout.match(/Tests\s+[^\n]+/) ?? ['no summary'])[0].replace(/\s+/g, ' '))

const passed = checks.every(c => c.ok)
writeFileSync(resolve(HERE, 'preflight-report.json'), JSON.stringify({ at: new Date().toISOString(), passed, checks }, null, 2))
console.log(passed ? 'PREFLIGHT OK' : 'PREFLIGHT FAILED')
process.exit(passed ? 0 : 1)
