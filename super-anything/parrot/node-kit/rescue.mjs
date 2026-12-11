#!/usr/bin/env node
/**
 * rescue.mjs — second pass over binaries that timed out in the 2s sweep.
 *
 * Slow starters (Java, Python, GUI toolkits) need more than 2 seconds. This
 * pass retries each hang with 8s and a wider safe-probe ladder. A probe that
 * prints output and then keeps running is recorded as `partial`, not `hang`.
 */
import { spawn } from 'node:child_process'
import { appendFileSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { loadNativeCatalog } from './gateway/native.mjs'

const CATALOG = process.env.PARROT_CATALOG || resolve(import.meta.dirname, '..', 'catalog-compact.json')
const FIRE = process.argv[2] || '/tmp/parrot-fire-full/fire.jsonl'
const OUT_DIR = process.argv[3] || '/tmp/parrot-fire-full'
const OUT = resolve(OUT_DIR, 'rescue.jsonl')
const TIMEOUT = Number(process.env.RESCUE_TIMEOUT_MS || 8000)
const CONC = Math.max(1, Number(process.env.RESCUE_CONCURRENCY || 10))
const PROBES = ['--version', '--help', '-h', '-V']
const MAX_OUT = 4000

mkdirSync(resolve(OUT_DIR, 'rescue-cwd'), { recursive: true })
writeFileSync(OUT, '')

const catalog = new Map(loadNativeCatalog(CATALOG).map((t) => [t.name, t]))
const records = readFileSync(FIRE, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l))
const jobs = records.filter((r) => r.status === 'hang')
process.stderr.write(`[rescue] ${jobs.length} hangs to retry\n`)

function probe(bin, args, timeoutMs) {
  return new Promise((resolvePromise) => {
    const started = Date.now()
    const env = { ...process.env, NO_COLOR: '1', TERM: 'dumb', DEBIAN_FRONTEND: 'noninteractive' }
    delete env.DISPLAY
    delete env.WAYLAND_DISPLAY
    if (process.env.RESCUE_ISOLATE_HOME === '1') {
      const isolated = resolve(OUT_DIR, 'home')
      mkdirSync(resolve(isolated, '.config'), { recursive: true })
      mkdirSync(resolve(isolated, '.cache'), { recursive: true })
      env.HOME = isolated
      env.XDG_CONFIG_HOME = resolve(isolated, '.config')
      env.XDG_CACHE_HOME = resolve(isolated, '.cache')
      env.XDG_DATA_HOME = resolve(isolated, '.local', 'share')
    }
    let child
    try {
      child = spawn(bin, args, { detached: true, stdio: ['ignore', 'pipe', 'pipe'], cwd: resolve(OUT_DIR, 'rescue-cwd'), env })
    } catch (error) {
      return resolvePromise({ error: error.code || String(error), ms: Date.now() - started })
    }
    let stdout = ''
    let stderr = ''
    let timedOut = false
    let settled = false
    const cap = (s) => (s.length < MAX_OUT ? s : s.slice(0, MAX_OUT))
    child.stdout.on('data', (c) => { stdout = cap(stdout + c.toString()) })
    child.stderr.on('data', (c) => { stderr = cap(stderr + c.toString()) })
    const timer = setTimeout(() => {
      timedOut = true
      try { process.kill(-child.pid, 'SIGKILL') } catch { /* gone */ }
      try { child.kill('SIGKILL') } catch { /* gone */ }
    }, timeoutMs)
    child.on('error', (error) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      resolvePromise({ error: error.code || String(error), stdout, stderr, ms: Date.now() - started })
    })
    child.on('close', (code, signal) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      resolvePromise({ code, signal, timedOut, stdout, stderr, ms: Date.now() - started })
    })
  })
}

async function rescue(tool) {
  const attempts = []
  for (const flag of PROBES) {
    const result = await probe(tool.path, [flag], TIMEOUT)
    attempts.push({ probe: flag, ...result })
    const output = Boolean(result.stdout || result.stderr)
    if (!result.error && !result.timedOut) break
    if (result.error) break
    if (result.timedOut && output) break
  }
  const last = attempts[attempts.length - 1]
  const output = Boolean(last.stdout || last.stderr)
  let status
  if (last.error === 'ENOENT') status = 'missing'
  else if (last.error) status = 'spawn_error'
  else if (!last.timedOut) status = 'fires'
  else if (output) status = 'partial'
  else status = 'hang'
  return {
    name: tool.name, path: tool.path, tier: tool.tier, category: tool.category,
    status, probe: attempts[attempts.length - 1].probe,
    exit_code: last.code ?? null, signal: last.signal ?? null,
    timed_out: Boolean(last.timedOut), ms: last.ms,
    output_chars: (last.stdout || '').length + (last.stderr || '').length,
    error: last.error ?? null, attempts: attempts.length,
  }
}

const totals = { fires: 0, partial: 0, hang: 0, missing: 0, spawn_error: 0 }
let next = 0
let done = 0

async function worker() {
  for (;;) {
    const index = next++
    if (index >= jobs.length) return
    const tool = catalog.get(jobs[index].name)
    if (!tool) {
      appendFileSync(OUT, JSON.stringify({ ...jobs[index], status: 'missing' }) + '\n')
      totals.missing++
      continue
    }
    const record = await rescue(tool)
    totals[record.status] = (totals[record.status] || 0) + 1
    appendFileSync(OUT, JSON.stringify(record) + '\n')
    done++
    if (done % 50 === 0) process.stderr.write(`[rescue] ${done}/${jobs.length} fires=${totals.fires} partial=${totals.partial} hang=${totals.hang}\n`)
  }
}

await Promise.all(Array.from({ length: CONC }, worker))
const summary = { total: jobs.length, timeout_ms: TIMEOUT, probes: PROBES, totals, out: OUT }
writeFileSync(resolve(OUT_DIR, 'rescue-summary.json'), JSON.stringify(summary, null, 2) + '\n')
console.log(JSON.stringify(summary, null, 2))
