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
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs'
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
// Canonical form for drift checks: object keys sorted at every depth. (A replacer
// array is not a substitute: JSON.stringify applies it as a key whitelist at every
// level, which silently dropped everything below the top-level key.)
const canonical = value =>
  Array.isArray(value) ? value.map(canonical)
    : value && typeof value === 'object'
      ? Object.fromEntries(Object.keys(value).sort().map(k => [k, canonical(value[k])]))
      : value
const stable = value => JSON.stringify(canonical(value))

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

// --- capability map + per-app skills -------------------------------------
// `guidance` in manifest.json is the hand-written part (domain, when to use,
// entry tools, notes); the tool lists and counts come from the live catalog,
// so the map cannot drift from what the gateway actually serves.

const CATALOG = resolve(CODEMODE, '.catalog.json')
const SKILLS_DIR = resolve(HERE, '../.dsh-standalone/home/skills')
const MAP_PATH = resolve(HERE, 'capability-map.json')

function catalog() {
  if (!existsSync(CATALOG)) throw new Error('no catalog at ' + CATALOG + '; refresh the gateway first')
  return readJson(CATALOG)
}

function buildMap(m) {
  const cat = catalog()
  const toolsByServer = {}
  const description = {}
  for (const [srv, v] of Object.entries(cat.servers || {})) {
    toolsByServer[srv] = (v.tools || []).map(t => t.name)
    // Key by server.tool: bare names collide across upstreams (search, run,
    // info), and a collision silently attaches the wrong description.
    for (const t of v.tools || []) description[srv + '.' + t.name] = t.description || ''
  }
  const apps = {}
  // Global name counts across the whole catalog: a name is unique when the
  // gateway serves it exactly once (rea/rea-android share 117, etc.).
  const globalCount = {}
  for (const list of Object.values(toolsByServer)) for (const n of list) globalCount[n] = (globalCount[n] || 0) + 1
  for (const [id, g] of Object.entries(m.guidance || {})) {
    if (!g.wired) continue
    const list = g.tools || (g.upstream ? toolsByServer[g.upstream] || [] : [])
    apps[id] = { ...g, tool_count: list.length, tools: list }
  }
  for (const [id, app] of Object.entries(apps)) {
    app.unique_count = app.tools.filter(n => globalCount[n] === 1).length
    app.entry_tools = (app.entry_tools || []).map(name => ({
      name,
      description: (description[app.upstream + '.' + name] || '').split('. ')[0].slice(0, 160),
    }))
  }
  const unwired = {}
  for (const [id, g] of Object.entries(m.guidance || {})) if (!g.wired) unwired[id] = g
  const entries = Object.values(toolsByServer).reduce((n, a) => n + a.length, 0)
  return {
    generatedAt: new Date().toISOString(),
    totals: { entries, unique: Object.keys(globalCount).length, apps: Object.keys(apps).length },
    apps,
    unwired,
  }
}

function yamlScalar(value) {
  return "'" + String(value).replace(/'/g, "''") + "'"
}

function skillText(id, app) {
  const pb = app.playbook || { triggers: [], steps: [], gates: [] }
  const triggers = (pb.triggers || []).map(t => '"' + t + '"').join(', ')
  const lines = []
  lines.push('---')
  lines.push('name: ' + app.skill)
  lines.push('description: ' + yamlScalar(
             (triggers ? 'Trigger: ' + triggers + '. ' : '') +
             app.when_to_use.replace(/\s+/g, ' ').trim() +
             ' Skip when: ' + app.when_not.replace(/\s+/g, ' ').trim()))
  lines.push('---')
  lines.push('')
  lines.push('# ' + id + ' — ' + app.domain)
  lines.push('')
  lines.push(app.when_to_use)
  lines.push('')
  if ((pb.steps || []).length) {
    lines.push('## Order of operations')
    lines.push('')
    pb.steps.forEach((s, i) => {
      lines.push((i + 1) + '. ' + (s.tool ? '`' + s.tool + '` — ' : '') + s.do)
    })
    lines.push('')
  }
  lines.push('## Start here')
  lines.push('')
  lines.push('| tool | what it does |')
  lines.push('|---|---|')
  for (const e of app.entry_tools) {
    lines.push('| `' + e.name + '` | ' + (e.description || 'see tool description').replace(/\|/g, '\\|') + ' |')
  }
  lines.push('')
  const gates = (pb.gates || []).filter(g => !(app.notes || []).includes(g))
  if (gates.length) {
    lines.push('## Gates')
    lines.push('')
    for (const g of gates) lines.push('- ' + g)
    lines.push('')
  }
  lines.push('## Rules')
  lines.push('')
  lines.push('- Do not use this app when: ' + app.when_not)
  for (const n of app.notes || []) lines.push('- ' + n)
  lines.push('')
  lines.push('## Wiring')
  lines.push('')
  lines.push('- upstream `' + app.upstream + '` — ' + app.tool_count + ' tools, ' +
             app.unique_count + ' unique names')
  lines.push('- docs: `' + (app.docs || '') + '`')
  lines.push('- discover: `codemode.search("' + id + '")` -> `describe` -> `execute`')
  if ((app.overlaps || []).length) {
    lines.push('- overlaps: ' + app.overlaps.map(o => '`' + o + '`').join(', ') +
               ' — same or overlapping tool names; choose by server prefix')
  }
  lines.push('')
  return lines.join('\n')
}

function routingText(apps) {
  const lines = []
  lines.push('---')
  lines.push('name: cap-routing')
  lines.push('description: ' + yamlScalar('Pick the right capability for a request. Maps user phrases ("rust anything", "rea", "craft", "parse this pdf", "search the web", "control my desktop") to the cap-* skill and the first tool to call. Load when the user names an app or when the right capability is unclear.'))
  lines.push('---')
  lines.push('')
  lines.push('# Capability routing')
  lines.push('')
  lines.push('| user says | app | skill | start with |')
  lines.push('|---|---|---|---|')
  for (const [id, app] of Object.entries(apps)) {
    const pb = app.playbook || { triggers: [] }
    const phrases = (pb.triggers || []).map(t => '"' + t + '"').join(', ') ||
                    app.domain.replace(/-/g, ' ')
    const first = (app.entry_tools && app.entry_tools[0] && app.entry_tools[0].name) || '-'
    lines.push('| ' + phrases + ' | ' + id + ' | `' + app.skill + '` | `' + first + '` |')
  }
  lines.push('')
  lines.push('If no row matches, search instead of guessing: `codemode.search("<keywords>")`,')
  lines.push('then `describe` the tool and `execute` it. Load the matching cap-* skill before')
  lines.push('calling anything in that app.')
  lines.push('')
  return lines.join('\n')
}

function map(check) {
  const m = loadManifest()
  const built = buildMap(m)
  const skills = {}
  for (const [id, app] of Object.entries(built.apps)) {
    skills[id] = skillText(id, app)
  }
  skills['routing'] = routingText(built.apps)
  const mapJson = JSON.stringify(built, null, 2) + '\n'
  const problems = []
  if (!check) {
    writeFileSync(MAP_PATH, mapJson)
    for (const [id, text] of Object.entries(skills)) {
      const dir = resolve(SKILLS_DIR, 'cap-' + id.toLowerCase())
      mkdirSync(dir, { recursive: true })
      writeFileSync(resolve(dir, 'SKILL.md'), text)
    }
    console.log('map: ' + Object.keys(built.apps).length + ' wired apps, ' +
                built.totals.entries + ' entries / ' + built.totals.unique + ' unique names')
    console.log('skills: ' + Object.keys(skills).map(s => 'cap-' + s.toLowerCase()).join(', '))
    return
  }
  if (!existsSync(MAP_PATH)) problems.push('missing ' + MAP_PATH)
  else {
    // generatedAt moves on every build; compare the substance only.
    const onDisk = readJson(MAP_PATH)
    delete onDisk.generatedAt
    const fresh = JSON.parse(mapJson)
    delete fresh.generatedAt
    if (JSON.stringify(onDisk) !== JSON.stringify(fresh)) problems.push('map drifted: ' + MAP_PATH)
  }
  for (const [id, text] of Object.entries(skills)) {
    const path = resolve(SKILLS_DIR, 'cap-' + id.toLowerCase(), 'SKILL.md')
    if (!existsSync(path)) problems.push('missing skill: ' + path)
    else if (readFileSync(path, 'utf8') !== text) problems.push('skill drifted: ' + path)
  }
  if (problems.length) {
    for (const p of problems) console.error('DRIFT:', p)
    process.exit(1)
  }
  console.log('ok: capability map and ' + Object.keys(skills).length + ' app skills match the manifest')
}

// --- docs: generated app pages ------------------------------------------

const DOCS_DIR = resolve(HERE, '..', 'docs')
const DOCS_APPS = resolve(DOCS_DIR, 'apps')
const RECIPES_PATH = resolve(DOCS_DIR, 'data', 'recipes.json')
const DSH_BADGE = '[![](https://img.shields.io/badge/powered_by-dsh-4D6BFE?style=flat-square&logo=deepseek&logoColor=white)](https://github.com/deepseek-ai/deepseek-harness)'

function loadRecipes() {
  try { return readJson(RECIPES_PATH) } catch { return {} }
}

function docsBrand(rel) {
  return '<p align="center"><img src="' + rel + 'brand/png/anything-mark-512.png" width="56" alt="Anything"></p>\n'
}

function appDoc(id, app, recipes) {
  const pb = app.playbook || {}
  const lines = []
  lines.push(docsBrand('../../'))
  lines.push('# ' + id)
  lines.push('')
  lines.push('**' + app.domain + '** · ' + app.tool_count + ' tools (' + app.unique_count +
             ' unique) · skill `' + app.skill + '`')
  lines.push('')
  if ((pb.triggers || []).length) {
    lines.push('**Trigger:** ' + pb.triggers.map(t => '"' + t + '"').join(', '))
    lines.push('')
  }
  lines.push(app.when_to_use)
  lines.push('')
  lines.push('> Not for: ' + app.when_not)
  lines.push('')
  lines.push('## Start here')
  lines.push('')
  lines.push('| tool | what it does |')
  lines.push('|---|---|')
  for (const e of app.entry_tools || []) {
    lines.push('| `' + e.name + '` | ' + (e.description || 'see tool description').replace(/\|/g, '\\|') + ' |')
  }
  lines.push('')
  const own = recipes[id] || []
  if (own.length) {
    lines.push('## Recipes')
    lines.push('')
    for (const r of own) {
      lines.push('### ' + r.title)
      lines.push('')
      for (const s of r.steps || []) lines.push('1. ' + s)
      lines.push('')
    }
  }
  if ((app.notes || []).length) {
    lines.push('## Rules')
    lines.push('')
    for (const n of app.notes) lines.push('- ' + n)
    lines.push('')
  }
  const gates = (pb.gates || []).filter(g => !(app.notes || []).includes(g))
  if (gates.length) {
    lines.push('## Gates')
    lines.push('')
    for (const g of gates) lines.push('- ' + g)
    lines.push('')
  }
  lines.push('## Wiring')
  lines.push('')
  lines.push('- server prefix: `' + id + '.`')
  lines.push('- docs: `' + (app.docs || '') + '`')
  lines.push('- discover: `codemode.search("' + id + '")` then `describe` then `execute`')
  if ((app.overlaps || []).length) {
    lines.push('- overlaps: ' + app.overlaps.map(o => '`' + o + '`').join(', '))
  }
  lines.push('')
  lines.push('---')
  lines.push('')
  lines.push(DSH_BADGE)
  lines.push('')
  return lines.join('\n')
}

function appsIndex(apps) {
  const lines = []
  lines.push(docsBrand('../../'))
  lines.push('# Apps')
  lines.push('')
  lines.push('Everything the gateway can reach, with the first tool to call. Each page has triggers,')
  lines.push('recipes, rules and gates.')
  lines.push('')
  lines.push('| app | tools | domain | first tool | skill |')
  lines.push('|---|---:|---|---|---|')
  for (const [id, app] of Object.entries(apps).sort((a, b) => b[1].tool_count - a[1].tool_count)) {
    const first = (app.entry_tools && app.entry_tools[0] && app.entry_tools[0].name) || '-'
    lines.push('| [`' + id + '`](' + id + '.md) | ' + app.tool_count + ' | ' + app.domain + ' | `' + first + '` | `' + app.skill + '` |')
  }
  lines.push('')
  lines.push('---')
  lines.push('')
  lines.push(DSH_BADGE)
  lines.push('')
  return lines.join('\n')
}

const HAND_WRITTEN = '<!-- caps:hand-written -->'

function docs(check) {
  const m = loadManifest()
  const built = buildMap(m)
  const recipes = loadRecipes()
  const files = {}
  for (const [id, app] of Object.entries(built.apps)) {
    files[resolve(DOCS_APPS, id + '.md')] = appDoc(id, app, recipes)
  }
  files[resolve(DOCS_APPS, 'README.md')] = appsIndex(built.apps)
  // A page that carries HAND_WRITTEN is maintained by hand: never overwritten, never reported as drift.
  for (const path of Object.keys(files)) {
    if (existsSync(path) && readFileSync(path, 'utf8').includes(HAND_WRITTEN)) {
      console.log('keep  ' + path + ' (hand-written)')
      delete files[path]
    }
  }
  const problems = []
  if (check) {
    for (const [path, text] of Object.entries(files)) {
      if (!existsSync(path)) problems.push('missing ' + path)
      else if (readFileSync(path, 'utf8') !== text) problems.push('drifted ' + path)
    }
    if (problems.length) { for (const p of problems) console.error('DRIFT:', p); process.exit(1) }
    console.log('ok: ' + Object.keys(built.apps).length + ' app pages + index match the manifest')
    return
  }
  mkdirSync(DOCS_APPS, { recursive: true })
  for (const [path, text] of Object.entries(files)) writeFileSync(path, text)
  console.log('docs: ' + Object.keys(built.apps).length + ' app pages + index written to ' + DOCS_DIR)
}


const command = process.argv[2]
if (command === 'migrate') migrate()
else if (command === 'gen') gen()
else if (command === 'verify') verify()
else if (command === 'list') list()
else if (command === 'doctor') doctor()
else if (command === 'matrix') matrix()
else if (command === 'show') show(process.argv[3])
else if (command === 'map') map(process.argv[3] === '--check')
else if (command === 'docs') docs(process.argv[3] === '--check')
else {
  console.error('usage: node caps.mjs migrate|gen|verify|list|doctor|matrix|map [--check]|docs [--check]|show <name>')
  process.exit(2)
}
