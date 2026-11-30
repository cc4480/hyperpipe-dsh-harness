import { mkdirSync, readFileSync, writeFileSync, renameSync, existsSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const STATE = process.env.AUTONOMY_STATE_DIR || join(REPO, 'state')
const CONFIG = join(STATE, 'config.json')
const QUEUE = join(STATE, 'queue.jsonl')

export const DEFAULTS = {
  mode: 'observe',          // observe | armed
  max_in_flight: 1,         // how many submitted goals may be open at once
  interval_s: 30,           // loop tick interval
  max_ticks: 20,            // hard cap: the loop stops after this many ticks
  repeat_limit: 5,          // halt when one goal text is submitted this many times
}

function ensure() { mkdirSync(STATE, { recursive: true }) }

export function loadConfig() {
  ensure()
  if (!existsSync(CONFIG)) return { ...DEFAULTS }
  try { return { ...DEFAULTS, ...JSON.parse(readFileSync(CONFIG, 'utf8')) } }
  catch { return { ...DEFAULTS } }
}

export function saveConfig(patch) {
  ensure()
  const next = { ...loadConfig() }
  if (patch.mode !== undefined) {
    if (!['observe', 'armed'].includes(patch.mode)) throw new Error('mode must be observe or armed')
    next.mode = patch.mode
  }
  if (patch.max_in_flight !== undefined) {
    const n = Number(patch.max_in_flight)
    if (!Number.isInteger(n) || n < 1 || n > 5) throw new Error('max_in_flight must be 1-5')
    next.max_in_flight = n
  }
  if (patch.interval_s !== undefined) {
    const n = Number(patch.interval_s)
    if (!Number.isInteger(n) || n < 10 || n > 600) throw new Error('interval_s must be 10-600')
    next.interval_s = n
  }
  if (patch.max_ticks !== undefined) {
    const n = Number(patch.max_ticks)
    if (!Number.isInteger(n) || n < 1 || n > 1000) throw new Error('max_ticks must be 1-1000')
    next.max_ticks = n
  }
  if (patch.repeat_limit !== undefined) {
    const n = Number(patch.repeat_limit)
    if (!Number.isInteger(n) || n < 2 || n > 20) throw new Error('repeat_limit must be 2-20')
    next.repeat_limit = n
  }
  writeFileSync(CONFIG, JSON.stringify(next, null, 2) + '\n')
  return next
}

export function readQueue() {
  ensure()
  if (!existsSync(QUEUE)) return []
  return readFileSync(QUEUE, 'utf8').split('\n').filter(Boolean).map(line => {
    try { return JSON.parse(line) } catch { return null }
  }).filter(Boolean)
}

export function writeQueue(items) {
  ensure()
  const tmp = QUEUE + '.tmp'
  writeFileSync(tmp, items.map(i => JSON.stringify(i)).join('\n') + (items.length ? '\n' : ''))
  renameSync(tmp, QUEUE)
}

export function addGoal({ text, title, requires_verification }) {
  const items = readQueue()
  const goal = {
    id: `goal-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    text, ...(title ? { title } : {}),
    added_at: new Date().toISOString(),
    status: 'pending',
    requires_verification: Boolean(requires_verification),
    verified: false,
  }
  items.push(goal)
  writeQueue(items)
  return goal
}

export function updateGoal(id, patch) {
  const items = readQueue()
  const goal = items.find(i => i.id === id)
  if (!goal) throw new Error(`unknown goal: ${id}`)
  Object.assign(goal, patch)
  writeQueue(items)
  return goal
}

export function queueStats() {
  const items = readQueue()
  const by = { pending: 0, submitted: 0, failed: 0 }
  for (const i of items) if (by[i.status] !== undefined) by[i.status]++
  const unverified = items.filter(i => i.requires_verification && !i.verified && i.status !== 'failed').length
  return { total: items.length, ...by, unverified }
}

/** Every arm event is appended here; there is no other writer. */
export function appendArmLog(entry) {
  ensure()
  const path = join(STATE, 'arm-log.jsonl')
  const line = JSON.stringify({ at: new Date().toISOString(), ...entry }) + '\n'
  if (!existsSync(path)) writeFileSync(path, line)
  else writeFileSync(path, readFileSync(path, 'utf8') + line)
  return entry
}

export function armLogPath() { return join(STATE, 'arm-log.jsonl') }
