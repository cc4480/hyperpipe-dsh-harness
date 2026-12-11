/**
 * Minimal client for the dsh-superagent loopback bridge.
 * Endpoints: GET /tools, POST /call {name,args}, POST /work {title?,text} (after the patch).
 */
const BASE = (process.env.SUPERAGENT_BRIDGE_URL || 'http://127.0.0.1:9401').replace(/\/+$/, '')
const TOKEN = process.env.SUPERAGENT_BRIDGE_TOKEN || ''

export function configured() {
  return Boolean(TOKEN)
}

async function request(path, { method = 'GET', body, timeoutMs = 30000 } = {}) {
  if (!TOKEN) throw new Error('SUPERAGENT_BRIDGE_TOKEN is not set; the bridge will refuse every call')
  const res = await fetch(BASE + path, {
    method,
    headers: {
      authorization: `Bearer ${TOKEN}`,
      ...(body === undefined ? {} : { 'content-type': 'application/json' }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(timeoutMs),
  })
  const text = await res.text()
  let payload
  try { payload = text ? JSON.parse(text) : null } catch { payload = { raw: text } }
  if (!res.ok) {
    const message = payload?.error || payload?.raw || `HTTP ${res.status}`
    const err = new Error(String(message))
    err.status = res.status
    throw err
  }
  return payload
}

export async function listTools() {
  const out = await request('/tools')
  return out.tools || []
}

export async function callTool(name, args = {}) {
  const out = await request('/call', { method: 'POST', body: { name, args } })
  return out.value
}

export async function submitWork({ title, text }) {
  const out = await request('/work', { method: 'POST', body: { ...(title ? { title } : {}), text } })
  return out.value
}

export async function orchestratorState() {
  const [settings, tickets] = await Promise.all([
    callTool('orchestrator_read', { resource: 'settings' }),
    callTool('orchestrator_read', { resource: 'tickets' }),
  ])
  return { settings, tickets }
}
