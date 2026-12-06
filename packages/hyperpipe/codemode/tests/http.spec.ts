import { describe, expect, it } from 'vitest'
import { DEFAULT_REQUEST_TIMEOUT_MS, createFetchTransport } from '../src/http.ts'
import { mcpHeaders } from '../src/protocol.ts'
import type { McpHttpRequest } from '../src/types.ts'

const REQUEST: McpHttpRequest = {
  url: 'http://127.0.0.1:8790/mcp',
  method: 'POST',
  headers: mcpHeaders({ method: 'tools/call', name: 'pc_x', auditTag: 'execute' }),
  body: '{"jsonrpc":"2.0"}',
}

interface Captured {
  url: string
  init: RequestInit
}

function fakeFetch(calls: Captured[], status = 200): typeof globalThis.fetch {
  return (async (input: string | URL | Request, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
    calls.push({ url, init: init ?? {} })
    return new Response('{"ok":true}', { status, headers: { 'content-type': 'application/json' } })
  })
}

describe('createFetchTransport', () => {
  it('posts the bridge request and returns status, headers, and text', async () => {
    const calls: Captured[] = []
    const transport = createFetchTransport({ fetch: fakeFetch(calls), timeoutMs: 5_000 })
    const response = await transport(REQUEST)
    expect(response.status).toBe(200)
    expect(response.body).toBe('{"ok":true}')
    expect(response.headers?.['content-type']).toBe('application/json')
    expect(calls).toHaveLength(1)
    expect(calls[0]?.url).toBe(REQUEST.url)
    expect(calls[0]?.init.method).toBe('POST')
    expect(calls[0]?.init.body).toBe(REQUEST.body)
    expect(calls[0]?.init.headers).toEqual(REQUEST.headers)
    expect(calls[0]?.init.signal).toBeInstanceOf(AbortSignal)
  })

  it('passes a non-2xx status through instead of throwing', async () => {
    const calls: Captured[] = []
    const transport = createFetchTransport({ fetch: fakeFetch(calls, 503) })
    expect((await transport(REQUEST)).status).toBe(503)
  })

  it('cancels with the outer signal', async () => {
    const calls: Captured[] = []
    const controller = new AbortController()
    const transport = createFetchTransport({ fetch: fakeFetch(calls), signal: controller.signal })
    controller.abort()
    await transport(REQUEST)
    expect((calls[0]?.init.signal as AbortSignal).aborted).toBe(true)
  })

  it('rejects a non-positive timeout', () => {
    expect(() => createFetchTransport({ timeoutMs: 0 })).toThrow(RangeError)
    expect(DEFAULT_REQUEST_TIMEOUT_MS).toBe(30_000)
  })
})
