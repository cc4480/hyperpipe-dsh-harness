import { spawn } from 'node:child_process'
import { createServer } from 'node:http'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { strict as assert } from 'node:assert'

const HERE = dirname(fileURLToPath(import.meta.url))
const SERVER = resolve(HERE, '..', 'src', 'server.mjs')
const STATE = mkdtempSync(join(tmpdir(), 'autonomy-harden-'))
let tickets = 0

const mock = createServer(async (req, res) => {
  const send = (s, v) => { res.writeHead(s, { 'content-type': 'application/json' }); res.end(JSON.stringify(v)) }
  if (req.headers.authorization !== 'Bearer test-token') return send(401, { ok: false, error: 'auth' })
  if (req.method === 'GET' && req.url === '/tools') return send(200, { tools: [] })
  if (req.method === 'POST' && req.url === '/call') {
    for await (const _ of req) {}
    return send(200, { ok: true, value: {} })
  }
  if (req.method === 'POST' && req.url === '/work') {
    let body = ''
    for await (const c of req) body += c
    JSON.parse(body)
    tickets += 1
    return send(200, { ok: true, value: { ticketId: 't-' + tickets } })
  }
  send(404, { ok: false, error: 'nf' })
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
  let i
  while ((i = buffer.indexOf('\n')) >= 0) {
    const line = buffer.slice(0, i); buffer = buffer.slice(i + 1)
    if (!line.trim()) continue
    const m = JSON.parse(line); const w = pending.get(m.id)
    if (w) { pending.delete(m.id); m.error ? w.reject(new Error(m.error.message)) : w.resolve(m.result) }
  }
})
const request = (method, params) => {
  const id = nextId++
  child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n')
  return new Promise((res, rej) => { pending.set(id, { resolve: res, reject: rej }); setTimeout(() => { if (pending.delete(id)) rej(new Error(method + ' timeout')) }, 10000) })
}
const call = async (name, args = {}) => JSON.parse((await request('tools/call', { name, arguments: args })).content[0].text)

try {
  await request('initialize', { protocolVersion: '2024-11-05', capabilities: {}, clientInfo: { name: 'h', version: '0' } })

  // 5. arm audit: one log line per arm, actor + source.
  await call('autonomy_config', { mode: 'armed' })
  await call('autonomy_config', { mode: 'observe' })
  await call('autonomy_config', { mode: 'armed' })
  const armLines = readFileSync(join(STATE, 'arm-log.jsonl'), 'utf8').trim().split('\n')
  assert.equal(armLines.length, 2, 'expected two arm events')
  const arm = JSON.parse(armLines[0])
  assert.equal(arm.source, 'autonomy_config')
  assert.ok(arm.actor && arm.at)

  // 4. verification gate: unverified goal stays flagged until passed.
  const sub = await call('autonomy_submit', { text: 'patch the thing', title: 'patch-thing', confirm: true, requires_verification: true })
  assert.equal(sub.submitted, true)
  let q = await call('autonomy_queue', { action: 'list' })
  assert.equal(q.count.unverified, 1, 'submitted goal must stay unverified')
  await call('autonomy_verify', { goal_id: sub.goal, passed: false, check: 'npm test', evidence: 'exit 1' })
  q = await call('autonomy_queue', { action: 'list' })
  assert.equal(q.count.unverified, 1, 'a failed verification must not clear the flag')
  await call('autonomy_verify', { goal_id: sub.goal, passed: true, check: 'npm test', evidence: 'exit 0' })
  q = await call('autonomy_queue', { action: 'list' })
  assert.equal(q.count.unverified, 0, 'a passing verification clears the flag')

  // 3a. repeated-action detector: same text submitted to the limit halts.
  await call('autonomy_config', { repeat_limit: 2, max_ticks: 10, max_in_flight: 5 })
  await call('autonomy_submit', { text: 'repeat me', confirm: true })
  await call('autonomy_submit', { text: 'repeat me', confirm: true })
  await call('autonomy_queue', { action: 'add', text: 'repeat me' })
  let t = await call('autonomy_loop', { action: 'tick' })
  assert.match(t.reason || '', /repeated_action/)
  assert.match(t.halted, /repeated_action/)

  // 3b. hard iteration cap.
  await call('autonomy_loop', { action: 'start' })
  await call('autonomy_loop', { action: 'stop' })
  await call('autonomy_config', { max_ticks: 1 })
  await call('autonomy_queue', { action: 'add', text: 'single tick' })
  t = await call('autonomy_loop', { action: 'tick' })
  assert.equal(t.ticked, true)
  t = await call('autonomy_loop', { action: 'tick' })
  assert.match(t.halted, /max_ticks/)

  console.log('hardening: ok — arm log, verification gate, repeat detector, max_ticks')
} finally {
  child.kill('SIGTERM'); mock.close(); rmSync(STATE, { recursive: true, force: true })
}
