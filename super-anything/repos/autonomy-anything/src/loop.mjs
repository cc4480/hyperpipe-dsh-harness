import { addGoal, loadConfig, queueStats, readQueue, updateGoal, writeQueue } from './state.mjs'
import { configured, submitWork } from './bridge.mjs'

const loop = { timer: null, ticks: 0, lastTick: null, lastError: null, running: false, halted: null }

export function loopStatus() {
  const cfg = loadConfig()
  return {
    running: loop.running, ticks: loop.ticks,
    last_tick: loop.lastTick, last_error: loop.lastError,
    interval_s: cfg.interval_s, max_ticks: cfg.max_ticks, halted: loop.halted,
  }
}

function halt(reason) {
  stop()
  loop.halted = reason
  return { ticked: false, reason, halted: reason, queue: queueStats() }
}

async function inFlight() {
  const cfg = loadConfig()
  const open = readQueue().filter(g => g.status === 'submitted')
  return { open: open.length, cap: cfg.max_in_flight }
}

/** One pass: submit pending goals while below max_in_flight. In observe mode it only reports. */
export async function tick() {
  const cfg = loadConfig()
  const stats = queueStats()
  if (loop.halted) return { ticked: false, reason: 'halted: ' + loop.halted, halted: loop.halted, queue: stats }
  if (loop.ticks >= cfg.max_ticks) return halt('max_ticks:' + cfg.max_ticks)
  if (cfg.mode !== 'armed') {
    return { ticked: false, reason: 'mode is observe; arm with autonomy_config mode=armed', queue: stats }
  }
  if (!configured()) {
    return { ticked: false, reason: 'SUPERAGENT_BRIDGE_TOKEN is not set', queue: stats }
  }
  const next = readQueue().find(g => g.status === 'pending')
  if (!next) return { ticked: false, reason: 'queue empty', queue: stats }
  // Repetition is a halt condition, independent of capacity: check it first.
  const repeats = readQueue().filter(g => g.text === next.text && g.status === 'submitted').length
  if (repeats >= cfg.repeat_limit) {
    updateGoal(next.id, { status: 'failed', error: 'repeated_action' })
    return halt('repeated_action:' + cfg.repeat_limit + 'x')
  }
  const { open, cap } = await inFlight()
  if (open >= cap) {
    return { ticked: false, reason: `${open} goal(s) already submitted (cap ${cap})`, queue: stats }
  }
  try {
    const result = await submitWork({ title: next.title, text: next.text })
    updateGoal(next.id, { status: 'submitted', ticket_id: result?.ticketId, submitted_at: new Date().toISOString() })
    loop.ticks++
    loop.lastTick = new Date().toISOString()
    loop.lastError = null
    return { ticked: true, goal: next.id, ticket_id: result?.ticketId, queue: queueStats() }
  } catch (error) {
    updateGoal(next.id, { status: 'failed', error: error.message })
    loop.lastError = error.message
    throw error
  }
}

export function start() {
  loop.halted = null
  if (loop.running) return loopStatus()
  const { interval_s } = loadConfig()
  loop.running = true
  loop.timer = setInterval(() => { tick().catch(error => { loop.lastError = error.message }) }, interval_s * 1000)
  return loopStatus()
}

export function stop() {
  if (loop.timer) clearInterval(loop.timer)
  loop.timer = null
  loop.running = false
  return loopStatus()
}

export { addGoal }
