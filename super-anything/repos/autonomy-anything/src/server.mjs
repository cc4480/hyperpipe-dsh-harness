#!/usr/bin/env node
/**
 * Autonomy Anything — a goal queue and an armed/observe loop for dsh-superagent.
 *
 * Dependency-free MCP server over stdio. It never works on its own until two
 * independent things are true: the superagent bridge exposes POST /work, and a
 * goal is submitted while mode=armed (a loop tick can do that). In observe mode
 * every submit path only reports what it would do.
 */
import { loadConfig, saveConfig, addGoal, updateGoal, readQueue, writeQueue, queueStats, appendArmLog, armLogPath } from './state.mjs'
import os from 'node:os'
import { configured, listTools, orchestratorState, submitWork } from './bridge.mjs'
import { loopStatus, start, stop, tick } from './loop.mjs'

const VERSION = '0.1.0'
const log = (...a) => process.stderr.write('[autonomy-anything] ' + a.join(' ') + '\n')

const TOOLS = [
  {
    name: 'autonomy_status',
    description: 'One call: mode (observe/armed), queue counts, loop state, and the connected superagent bridge (paused, eval mode, ticket count). Read-only.',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'autonomy_config',
    description: 'Read or change the loop gate. mode=observe (default, never submits) or armed; max_in_flight 1-5; interval_s 10-600.',
    inputSchema: {
      type: 'object',
      properties: {
        mode: { type: 'string', enum: ['observe', 'armed'] },
        max_in_flight: { type: 'integer', minimum: 1, maximum: 5 },
        interval_s: { type: 'integer', minimum: 10, maximum: 600 },
      },
    },
  },
  {
    name: 'autonomy_queue',
    description: 'Manage the goal queue: add a goal, list goals, or clear finished ones. Adding never submits anything.',
    inputSchema: {
      type: 'object',
      properties: {
        action: { type: 'string', enum: ['add', 'list', 'clear'] },
        text: { type: 'string', description: 'Goal text for action=add (max 4000 chars).' },
        title: { type: 'string', description: 'Optional ticket title.' },
        limit: { type: 'integer', description: 'For list; default 20.' },
      },
      required: ['action'],
    },
  },
  {
    name: 'autonomy_submit',
    description: 'Submit one goal immediately as a superagent ticket. Refused unless mode=armed AND confirm=true. Returns the ticketId.',
    inputSchema: {
      type: 'object',
      properties: {
        text: { type: 'string' },
        title: { type: 'string' },
        confirm: { type: 'boolean', description: 'Explicit confirmation required by the armed gate.' },
      },
      required: ['text'],
    },
  },
  {
    name: 'autonomy_verify',
    description: 'Record a verification result for a goal. A goal that requires verification stays flagged (queue.unverified) until passed=true is recorded; a patch without it is never treated as done.',
    inputSchema: {
      type: 'object',
      properties: {
        goal_id: { type: 'string' },
        passed: { type: 'boolean' },
        check: { type: 'string', description: 'What was run, e.g. "npm test" or a re-run of the failing check.' },
        evidence: { type: 'string', description: 'Exit code or output excerpt.' },
      },
      required: ['goal_id', 'passed'],
    },
  },
  {
    name: 'autonomy_loop',
    description: 'Drive the queue: start/stop the interval loop, read its state, or tick it once. A tick submits at most up to max_in_flight pending goals and only when mode=armed.',
    inputSchema: {
      type: 'object',
      properties: { action: { type: 'string', enum: ['start', 'stop', 'status', 'tick'] } },
      required: ['action'],
    },
  },
]

function text(value, isError = false) {
  const body = typeof value === 'string' ? value : JSON.stringify(value, null, 2)
  return { content: [{ type: 'text', text: body }], ...(isError ? { isError: true } : {}) }
}

async function status() {
  const config = loadConfig()
  const out = {
    mode: config.mode, max_in_flight: config.max_in_flight, interval_s: config.interval_s,
    queue: queueStats(), loop: loopStatus(), bridge: { configured: configured() },
  }
  if (!configured()) {
    out.bridge.error = 'SUPERAGENT_BRIDGE_TOKEN is not set'
    return out
  }
  try {
    const tools = await listTools()
    const state = await orchestratorState()
    out.bridge.ok = true
    out.bridge.tool_count = tools.length
    out.bridge.paused = state.settings?.pause?.value?.paused ?? null
    out.bridge.eval_mode = state.settings?.eval?.value?.mode ?? null
    out.bridge.tickets = state.tickets?.items?.length ?? 0
  } catch (error) {
    out.bridge.ok = false
    out.bridge.error = error.message
    out.bridge.status = error.status ?? null
  }
  out.arm_log = armLogPath()
  return out
}

async function callTool(name, args) {
  if (name === 'autonomy_status') return status()

  if (name === 'autonomy_config') {
    const patch = {}
    for (const key of ['mode', 'max_in_flight', 'interval_s', 'max_ticks', 'repeat_limit']) {
      if (args[key] !== undefined) patch[key] = args[key]
    }
    if (Object.keys(patch).length === 0) return loadConfig()
    const before = loadConfig()
    const next = saveConfig(patch)
    if (next.mode === 'armed' && before.mode !== 'armed') {
      appendArmLog({ actor: os.userInfo().username, source: 'autonomy_config', note: typeof args.note === 'string' ? args.note : null })
    }
    return next
  }

  if (name === 'autonomy_queue') {
    if (args.action === 'add') {
      if (typeof args.text !== 'string' || !args.text.trim()) throw new Error('text must be a non-empty string')
      if (args.text.length > 4000) throw new Error('text exceeds 4000 chars')
      return addGoal({ text: args.text, title: args.title, requires_verification: args.requires_verification === true })
    }
    if (args.action === 'list') {
      const limit = Math.min(Math.max(Number(args.limit) || 20, 1), 200)
      return { count: queueStats(), items: readQueue().slice(-limit) }
    }
    if (args.action === 'clear') {
      const items = readQueue()
      const keep = items.filter(g => g.status === 'pending' || g.status === 'submitted')
      writeQueue(keep)
      return { kept: keep.length, removed: items.length - keep.length }
    }
    throw new Error('action must be add | list | clear')
  }

  if (name === 'autonomy_submit') {
    const config = loadConfig()
    if (typeof args.text !== 'string' || !args.text.trim()) throw new Error('text must be a non-empty string')
    if (args.text.length > 4000) throw new Error('text exceeds 4000 chars')
    if (config.mode !== 'armed') {
      return { submitted: false, armed: false, reason: 'mode is observe; set mode=armed with autonomy_config first' }
    }
    if (args.confirm !== true) {
      return { submitted: false, armed: true, reason: 'confirm:true is required for a direct submit' }
    }
    try {
      const result = await submitWork({ text: args.text, title: args.title })
      const goal = addGoal({ text: args.text, title: args.title, requires_verification: args.requires_verification === true })
      updateGoal(goal.id, { status: 'submitted', ticket_id: result?.ticketId, submitted_at: new Date().toISOString() })
      return { submitted: true, ticket_id: result?.ticketId ?? null, goal: goal.id }
    } catch (error) {
      if (error.status === 404) {
        return { submitted: false, error: 'the superagent bridge has no POST /work route yet',
                 fix: 'apply patch/0001-bridge-work-route.patch to dsh-superagent, rebuild, restart the profile' }
      }
      throw error
    }
  }

  if (name === 'autonomy_verify') {
    const goal = readQueue().find(g => g.id === args.goal_id)
    if (!goal) throw new Error('unknown goal: ' + args.goal_id)
    if (typeof args.passed !== 'boolean') throw new Error('passed must be a boolean')
    return updateGoal(goal.id, {
      verified: args.passed === true,
      verification: {
        passed: args.passed === true,
        check: typeof args.check === 'string' ? args.check : null,
        evidence: typeof args.evidence === 'string' ? args.evidence : null,
        at: new Date().toISOString(),
      },
    })
  }

  if (name === 'autonomy_loop') {
    if (args.action === 'start') return start()
    if (args.action === 'stop') return stop()
    if (args.action === 'status') return loopStatus()
    if (args.action === 'tick') return tick()
    throw new Error('action must be start | stop | status | tick')
  }

  throw new Error(`unknown tool '${name}'`)
}

// --- JSON-RPC over stdio ------------------------------------------------

function send(message) { process.stdout.write(JSON.stringify(message) + '\n') }
function reply(id, result) { send({ jsonrpc: '2.0', id, result }) }
function fail(id, code, message) { send({ jsonrpc: '2.0', id, error: { code, message } }) }

async function handle(message) {
  const { id, method, params } = message
  if (method === 'initialize') {
    reply(id, { protocolVersion: params?.protocolVersion || '2024-11-05', capabilities: { tools: {} }, serverInfo: { name: 'autonomy-anything', version: VERSION } })
    return
  }
  if (method === 'notifications/initialized') return
  if (method === 'ping') { reply(id, {}); return }
  if (method === 'tools/list') { reply(id, { tools: TOOLS }); return }
  if (method === 'tools/call') {
    try { reply(id, text(await callTool(params?.name, params?.arguments || {}))) }
    catch (error) { reply(id, text(`ERROR: ${error.message}`, true)) }
    return
  }
  if (id !== undefined) fail(id, -32601, `method not found: ${method}`)
}

let buffer = ''
process.stdin.on('data', (chunk) => {
  buffer += chunk.toString()
  let index
  while ((index = buffer.indexOf('\n')) >= 0) {
    const line = buffer.slice(0, index).trim()
    buffer = buffer.slice(index + 1)
    if (!line) continue
    let message
    try { message = JSON.parse(line) } catch { log('bad JSON on stdin; ignored'); continue }
    handle(message).catch((error) => { log('handler crashed: ' + error.message); if (message.id !== undefined) fail(message.id, -32603, error.message) })
  }
})

process.stdin.on('end', () => process.exit(0))
log(`ready: mode=${loadConfig().mode}`)
