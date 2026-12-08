import { spawn } from 'node:child_process'
import { createServer } from 'node:http'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { strict as assert } from 'node:assert'

const HERE = dirname(fileURLToPath(import.meta.url))
const SERVER = resolve(HERE, '..', 'src', 'server.mjs')
const STATE = mkdtempSync(join(tmpdir(), 'autonomy-test-'))
let tickets = 0

// Mock superagent bridge: tools, /call orchestrator_read, and /work.
const mock = createServer(async (req, res) => {
  const send = (status, value) => { res.writeHead(status, { 'content-type': 'application/json' }); res.end(JSON.stringify(value)) }
  if (req.headers.authorization !== 'Bearer test-token') return send(401, { ok: false, error: 'A bearer token is required' })
  if (req.method === 'GET' && req.url === '/tools') return send(200, { tools: [{ name: 'orchestrator_read' }, { name: 'orchestrator_route' }] })
  if (req.method === 'POST' && req.url === '/call') {
    let body = ''
    for await (const chunk of req) body += chunk
    const { name, args } = JSON.parse(body)
    if (name !== 'orchestrator_read') return send(404, { ok: false, error: 'unknown tool' })
    if (args.resource === 'settings') return send(200, { ok: true, value: { pause: { value: { paused: false } }, eval: { value: { mode: 'observe' } } } })
    if (args.resource === 'tickets') return send(200, { ok: true, value: { items: [] } })
    return send(404, { ok: false, error: 'unknown resource' })
  }
  if (req.method === 'POST' && req.url === '/work') {
    let body = ''
    for await (const chunk of req) body += chunk
    const { text } = JSON.parse(body)
    if (!text) return send(400, { ok: false, error: 'text required' })
    tickets += 1
    return send(200, { ok: true, value: { ticketId: `t-${tickets}` } })
  }
  send(404, { ok: false, error: 'not found' })
})
await new Promise(r => mock.listen(0, '127.0.0.1', r))
const port = mock.address().port

const child = spawn(process.execPath, [SERVER], {
  stdio: ['pipe', 'pipe', 'inherit'],
  env: { ...process.env, AUTONOMY_STATE_DIR: STATE, SUPERAGENT_BRIDGE_URL: `http://127.0.0.1:${port}`, SUPERAGENT_BRIDGE_TOKEN: 'test-token' },
})
let buffer = ''
const pending = new Map()
let nextId = 1
child.stdout.on('data', (chunk) => {
  buffer += chunk.toString()
  let index
  while ((index = buffer.indexOf('\n')) >= 0) {
    const line = buffer.slice(0, index)
    buffer = buffer.slice(index + 1)
    if (!line.trim()) continue
    const message = JSON.parse(line)
    const waiter = pending.get(message.id)
    if (waiter) { pending.delete(message.id); message.error ? waiter.reject(new Error(message.error.message)) : waiter.resolve(message.result) }
  }
})
function request(method, params) {
  const id = nextId++
  child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n')
  return new Promise((res, rej) => { pending.set(id, { resolve: res, reject: rej }); setTimeout(() => { if (pending.delete(id)) rej(new Error(method + ' timed out')) }, 10000) })
}
const call = async (name, args = {}) => {
  const r = await request('tools/call', { name, arguments: args })
  return { isError: r.isError, value: JSON.parse(r.content[0].text) }
}

try {
  await request('initialize', { protocolVersion: '2024-11-05', capabilities: {}, clientInfo: { name: 'smoke', version: '0' } })
  const list = await request('tools/list', {})
  assert.deepEqual(list.tools.map(t => t.name).sort(), ['autonomy_config', 'autonomy_loop', 'autonomy_queue', 'autonomy_status', 'autonomy_submit', 'autonomy_verify'])

  const st = await call('autonomy_status')
  assert.equal(st.value.mode, 'observe')
  assert.equal(st.value.bridge.ok, true)
  assert.equal(st.value.bridge.tool_count, 2)

  const observe = await call('autonomy_submit', { text: 'do a thing', confirm: true })
  assert.equal(observe.value.submitted, false)
  assert.match(observe.value.reason, /observe/)

  await call('autonomy_config', { mode: 'armed', max_in_flight: 1 })
  const noConfirm = await call('autonomy_submit', { text: 'do a thing' })
  assert.equal(noConfirm.value.submitted, false)
  assert.match(noConfirm.value.reason, /confirm/)

  const direct = await call('autonomy_submit', { text: 'do a thing', confirm: true })
  assert.equal(direct.value.submitted, true)
  assert.equal(direct.value.ticket_id, 't-1')

  const added = await call('autonomy_queue', { action: 'add', text: 'queued thing', title: 'Queued' })
  assert.equal(added.value.status, 'pending')
  const listed = await call('autonomy_queue', { action: 'list' })
  assert.equal(listed.value.items.length, 2)
  assert.equal(listed.value.count.pending, 1)
  assert.equal(listed.value.count.submitted, 1)

  const capped = await call('autonomy_loop', { action: 'tick' })
  assert.equal(capped.value.ticked, false)
  assert.match(capped.value.reason, /cap 1/)

  await call('autonomy_config', { max_in_flight: 2 })
  const ticked = await call('autonomy_loop', { action: 'tick' })
  assert.equal(ticked.value.ticked, true)
  assert.equal(ticked.value.ticket_id, 't-2')

  const started = await call('autonomy_loop', { action: 'start' })
  assert.equal(started.value.running, true)
  const stopped = await call('autonomy_loop', { action: 'stop' })
  assert.equal(stopped.value.running, false)

  const cleared = await call('autonomy_queue', { action: 'clear' })
  assert.equal(cleared.value.removed, 0)

  console.log('smoke: ok — gate, queue, loop cap, direct submit, bridge status')
} finally {
  child.kill('SIGTERM')
  mock.close()
  rmSync(STATE, { recursive: true, force: true })
}
