/**
 * Capability manifest: one source of truth for everything the codemode gateway
 * can reach, and the generator that renders the three config files from it.
 *
 * Before this, capabilities lived in three places (upstreams.json, tools.json,
 * binaries.json) with no way to tell whether they agreed. Now the manifest owns
 * them, `gen` renders the files, and `verify` fails if any file has drifted from
 * the manifest.
 *
 *   node caps.mjs migrate   # build manifest.json from the existing configs (once)
 *   node caps.mjs gen       # render configs from manifest.json
 *   node caps.mjs verify    # fail when a config differs from the manifest
 *   node caps.mjs list      # human summary
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const CODEMODE = resolve(HERE, 'codemode')
const MANIFEST = resolve(HERE, 'manifest.json')
const TARGETS = {
  upstreams: resolve(CODEMODE, 'upstreams.json'),
  wrappers: resolve(HERE, 'tools.json'),
  binaries: resolve(CODEMODE, 'binaries.json'),
}

const readJson = p => JSON.parse(readFileSync(p, 'utf8'))
const writeJson = (p, value) => writeFileSync(p, JSON.stringify(value, null, 2) + '\n')
const stable = value => JSON.stringify(value, Object.keys(value || {}).sort())

function loadManifest() {
  if (!existsSync(MANIFEST)) throw new Error(`no manifest at ${MANIFEST}; run: node caps.mjs migrate`)
  return readJson(MANIFEST)
}

/** Render the three config files exactly as the gateway expects them. */
function render(manifest) {
  return {
    upstreams: { servers: manifest.upstreams },
    wrappers: { tools: manifest.wrappers },
    binaries: { binaries: manifest.binaries },
  }
}

function migrate() {
  const upstreams = readJson(TARGETS.upstreams).servers
  const wrappers = readJson(TARGETS.wrappers).tools
  const binaries = readJson(TARGETS.binaries).binaries
  const manifest = {
    version: 1,
    note: 'Single source of truth. Edit here, then run: node caps.mjs gen',
    upstreams,
    wrappers,
    binaries,
  }
  writeJson(MANIFEST, manifest)
  console.log(`migrated: ${Object.keys(upstreams).length} upstreams, ${wrappers.length} wrappers, ${binaries.length} binaries`)
}

function gen() {
  const rendered = render(loadManifest())
  writeJson(TARGETS.upstreams, rendered.upstreams)
  writeJson(TARGETS.wrappers, rendered.wrappers)
  writeJson(TARGETS.binaries, rendered.binaries)
  console.log('generated: upstreams.json, tools.json, binaries.json')
}

function verify() {
  const rendered = render(loadManifest())
  const problems = []
  for (const [label, path] of Object.entries(TARGETS)) {
    if (!existsSync(path)) { problems.push(`${label}: missing ${path}`); continue }
    const actual = readJson(path)
    if (stable(actual) !== stable(rendered[label])) problems.push(`${label}: drifted from manifest (${path})`)
  }
  if (problems.length) {
    for (const p of problems) console.error('DRIFT:', p)
    process.exit(1)
  }
  const m = loadManifest()
  console.log(`ok: ${Object.keys(m.upstreams).length} upstreams, ${m.wrappers.length} wrappers, ${m.binaries.length} binaries — configs match the manifest`)
}

function list() {
  const m = loadManifest()
  console.log('upstreams:')
  for (const [name, cfg] of Object.entries(m.upstreams)) {
    console.log(`  ${name.padEnd(16)} ${cfg.transport || 'stdio'}  ${cfg.command || cfg.url || ''}`.slice(0, 110))
  }
  console.log(`wrappers (${m.wrappers.length}): ${m.wrappers.map(w => w.name).join(', ')}`)
  console.log(`binaries (${m.binaries.length}): ${m.binaries.map(b => b.name).join(', ')}`)
}


const defaults = { CODEMODE_ROOT: CODEMODE, CODEMODE_REPOS: resolve(CODEMODE, "..", "..", "repos"), NODE_BIN: process.execPath }

/** Resolve ${VAR} / ${VAR:-fallback} the same way the gateway does. */
function expand(value) {
  return String(value).replace(/\$\{([A-Za-z_][A-Za-z0-9_]*)(?::-([^}]*))?\}/g, (_, name, fallback) => {
    const v = process.env[name] ?? defaults[name] ?? fallback
    if (v === undefined) throw new Error("unset ${" + name + "}")
    return v
  })
}

function doctor() {
  const m = loadManifest()
  let bad = 0
  let total = 0
  for (const [name, cfg] of Object.entries(m.upstreams)) {
    if (cfg.enabled === false) { console.log("skip  " + name); continue }
    total++
    let cmd, cwd
    try { cmd = expand(cfg.command); cwd = cfg.cwd ? expand(cfg.cwd) : undefined }
    catch (e) { console.log("FAIL  " + name + ": " + e.message); bad++; continue }
    const isPath = cmd.includes("/")
    const okCmd = isPath ? existsSync(cmd) : true
    const okCwd = !cwd || existsSync(cwd)
    if (okCmd && okCwd) console.log("ok    " + name)
    else { console.log("FAIL  " + name + ": " + (!okCmd ? "missing " + cmd : "missing cwd " + cwd)); bad++ }
  }
  console.log(bad ? bad + " of " + total + " broken" : "all " + total + " upstreams resolvable")
  if (bad) process.exit(1)
}

function matrix() {
  const m = loadManifest()
  for (const [n, c] of Object.entries(m.upstreams)) {
    console.log((n + "                    ").slice(0, 16) + String(c.command).slice(0, 52))
  }
  console.log("wrappers: " + m.wrappers.length + "  binaries: " + m.binaries.length)
}

function show(name) {
  const m = loadManifest()
  if (m.upstreams[name]) { console.log(JSON.stringify(m.upstreams[name], null, 2)); return }
  const w = m.wrappers.find(x => x.name === name)
  if (w) { console.log(JSON.stringify(w, null, 2)); return }
  console.error("no capability named " + name); process.exit(1)
}

const command = process.argv[2]
if (command === 'migrate') migrate()
else if (command === 'gen') gen()
else if (command === 'verify') verify()
else if (command === 'list') list()
else if (command === 'doctor') doctor()
else if (command === 'matrix') matrix()
else if (command === 'show') show(process.argv[3])
else {
  console.error('usage: node caps.mjs migrate|gen|verify|list|doctor|matrix|show <name>')
  process.exit(2)
}
