#!/usr/bin/env node
/**
 * sweep.mjs — fire every catalog binary with a safe probe.
 *
 * Probes are `--version`, then `--help` when the first probe hangs or exits
 * silently. Nothing is called with an operation flag, so this is a liveness
 * test, not a usage test. GUI tools get no DISPLAY and fail fast.
 *
 * Output: one JSON line per binary plus a summary JSON.
 *   node sweep.mjs [outDir]
 *   SWEEP_LIMIT=20 SWEEP_CONCURRENCY=4 node sweep.mjs /tmp/sweep-smoke
 */
import { spawn } from 'node:child_process'
import { appendFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { loadNativeCatalog } from './gateway/native.mjs'

const CATALOG = process.env.PARROT_CATALOG || resolve(import.meta.dirname, '..', 'catalog-compact.json')
const OUT_DIR = process.argv[2] || '/tmp/parrot-fire'
const OUT = resolve(OUT_DIR, 'fire.jsonl')
const SUMMARY = resolve(OUT_DIR, 'summary.json')
const CONC = Math.max(1, Number(process.env.SWEEP_CONCURRENCY || 12))
const TIMEOUT = Math.max(250, Number(process.env.SWEEP_TIMEOUT_MS || 2000))
const LIMIT = Number(process.env.SWEEP_LIMIT || 0)
const MAX_OUT = 4000

mkdirSync(OUT_DIR, { recursive: true })
mkdirSync(resolve(OUT_DIR, 'cwd'), { recursive: true })
writeFileSync(OUT, '')

const catalog = loadNativeCatalog(CATALOG)
const jobs = LIMIT > 0 ? catalog.slice(0, LIMIT) : catalog

function probe(bin, args, timeoutMs) {
  return new Promise((resolvePromise) => {
    const started = Date.now()
    const env = { ...process.env, NO_COLOR: '1', TERM: 'dumb', DEBIAN_FRONTEND: 'noninteractive' }
    delete env.DISPLAY
    delete env.WAYLAND_DISPLAY
    let child
    try {
      child = spawn(bin, args, {
        detached: true,
        stdio: ['ignore', 'pipe', 'pipe'],
        cwd: resolve(OUT_DIR, 'cwd'),
        env,
      })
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

function fired(r) {
  return !r.error && !r.timedOut
}

async function probeTool(tool) {
  const attempts = []
  let result = await probe(tool.path, ['--version'], TIMEOUT)
  attempts.push({ probe: '--version', ...result })
  const silent = !result.stdout && !result.stderr
  if (!fired(result) || (silent && result.code !== 0)) {
    result = await probe(tool.path, ['--help'], TIMEOUT)
    attempts.push({ probe: '--help', ...result })
  }
  const last = attempts[attempts.length - 1]
  let status
  if (last.error === 'ENOENT') status = 'missing'
  else if (last.error) status = 'spawn_error'
  else if (last.timedOut) status = 'hang'
  else status = 'fires'
  return {
    name: tool.name,
    path: tool.path,
    tier: tool.tier,
    category: tool.category,
    status,
    probe: attempts[attempts.length - 1].probe,
    exit_code: last.code ?? null,
    signal: last.signal ?? null,
    timed_out: Boolean(last.timedOut),
    ms: last.ms,
    output_chars: (last.stdout || '').length + (last.stderr || '').length,
    error: last.error ?? null,
    attempts: attempts.length,
  }
}

const totals = { fires: 0, hang: 0, missing: 0, spawn_error: 0 }
const byTier = {}
let next = 0
let done = 0
const startedAll = Date.now()

async function worker() {
  for (;;) {
    const index = next++
    if (index >= jobs.length) return
    const tool = jobs[index]
    const record = await probeTool(tool)
    totals[record.status] = (totals[record.status] || 0) + 1
    const tier = record.tier || 'local'
    byTier[tier] = byTier[tier] || { fires: 0, hang: 0, missing: 0, spawn_error: 0 }
    byTier[tier][record.status] = (byTier[tier][record.status] || 0) + 1
    appendFileSync(OUT, JSON.stringify(record) + '\n')
    done++
    if (done % 250 === 0) {
      process.stderr.write(`[sweep] ${done}/${jobs.length} fires=${totals.fires} hang=${totals.hang} missing=${totals.missing} error=${totals.spawn_error}\n`)
    }
  }
}

await Promise.all(Array.from({ length: CONC }, worker))
const summary = {
  catalog: CATALOG,
  total: jobs.length,
  concurrency: CONC,
  timeout_ms: TIMEOUT,
  duration_s: Math.round((Date.now() - startedAll) / 1000),
  totals,
  by_tier: byTier,
  out: OUT,
}
writeFileSync(SUMMARY, JSON.stringify(summary, null, 2) + '\n')
console.log(JSON.stringify(summary, null, 2))
