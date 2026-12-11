import { spawn } from 'node:child_process'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { strict as assert } from 'node:assert'

const HERE = dirname(fileURLToPath(import.meta.url))
const SERVER = resolve(HERE, '..', 'src', 'server.mjs')

const child = spawn(process.execPath, [SERVER], { stdio: ['pipe', 'pipe', 'inherit'] })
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
    if (waiter) {
      pending.delete(message.id)
      message.error ? waiter.reject(new Error(message.error.message)) : waiter.resolve(message.result)
    }
  }
})

function request(method, params) {
  const id = nextId++
  child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n')
  return new Promise((resolvePromise, reject) => {
    pending.set(id, { resolve: resolvePromise, reject })
    setTimeout(() => {
      if (pending.delete(id)) reject(new Error(method + ' timed out'))
    }, 15000)
  })
}

function callTool(name, args) {
  return request('tools/call', { name, arguments: args })
}

try {
  const init = await request('initialize', {
    protocolVersion: '2024-11-05',
    capabilities: {},
    clientInfo: { name: 'smoke', version: '0' },
  })
  assert.equal(init.serverInfo.name, 'binary-anything')
  child.stdin.write(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) + '\n')

  const list = await request('tools/list', {})
  const names = list.tools.map((t) => t.name).sort()
  assert.deepEqual(names, ['binary_help', 'binary_info', 'binary_list', 'binary_run'])

  const all = JSON.parse((await callTool('binary_list', {})).content[0].text)
  assert.ok(all.count >= 20, 'expected the manifest binaries, got ' + all.count)
  assert.ok(all.binaries.some((b) => b.name === 'jq'))

  const cat = JSON.parse((await callTool('binary_list', { tag: 'documents' })).content[0].text)
  assert.ok(cat.binaries.every((b) => b.tags.includes('documents')))

  const run = JSON.parse((await callTool('binary_run', {
    name: 'jq', args: ['-n', '{"ok": true}'],
  })).content[0].text)
  assert.equal(run.exit, 0)
  assert.match(run.stdout, /"ok":\s*true/)

  const bad = await callTool('binary_run', { name: 'definitely-not-whitelisted' })
  assert.equal(bad.isError, true)
  assert.match(bad.content[0].text, /unknown binary/)

  const help = await callTool('binary_help', { name: 'jq' })
  assert.equal(help.isError, undefined)
  assert.match(help.content[0].text, /jq/i)

  console.log('smoke: ok — list/info/help/run + whitelist refusal')
} finally {
  child.kill('SIGTERM')
}
