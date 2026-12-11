import { describe, expect, it } from 'vitest'
import { MCP2026BridgeGate } from '../src/gate.ts'
import { HANDLE_PATTERN, RETURN_CAP } from '../src/handles.ts'
import { McpHttpError, McpRpcError, mcpHeaders } from '../src/protocol.ts'
import { bodyOf, rpc, rpcError, stub, textResult, toolsPage } from './support/stub.ts'

const ENDPOINT = 'http://127.0.0.1:8790/mcp'

describe('SEP-2243 headers reach the wire', () => {
  it('sends the exact header set and JSON-RPC body for a tool call', async () => {
    const endpoint = stub(() => rpc(textResult('hello')))
    const gate = new MCP2026BridgeGate({ endpoint: ENDPOINT, transport: endpoint.transport })
    const result = await gate.callTool('pc_read_file', { path: '/tmp/a.ts' })
    expect(result).toEqual({ status: 'ok', text: 'hello', isError: false, capped: false, fullLength: 5 })
    const request = endpoint.requests[0]
    expect(request?.url).toBe(ENDPOINT)
    expect(request?.method).toBe('POST')
    expect(request?.headers).toEqual(mcpHeaders({ method: 'tools/call', name: 'pc_read_file', auditTag: 'execute' }))
    expect(bodyOf(request!)).toEqual({
      jsonrpc: '2.0',
      id: 1,
      method: 'tools/call',
      params: { name: 'pc_read_file', arguments: { path: '/tmp/a.ts' } },
    })
  })

  it('tags each bridge stage on the call it makes', async () => {
    const endpoint = stub(() => rpc(textResult('ok')))
    const gate = new MCP2026BridgeGate({ endpoint: ENDPOINT, transport: endpoint.transport })
    for (const stage of ['search', 'execute', 'sptc', 'paste', 'dag'] as const) {
      await gate.callTool('pc_x', {}, { auditStage: stage })
    }
    expect(endpoint.requests.map(request => request.headers['X-Audit-Tag']))
      .toEqual(['codemode.search', 'codemode.execute', 'codemode.sptc', 'codemode.paste', 'codemode.dag'])
    expect(endpoint.requests.map(request => request.headers['MCP-Protocol-Version']))
      .toEqual(['2026-07-28', '2026-07-28', '2026-07-28', '2026-07-28', '2026-07-28'])
  })

  it('merges configured headers without dropping the protocol set', async () => {
    const endpoint = stub(() => rpc(textResult('ok')))
    const gate = new MCP2026BridgeGate({ endpoint: ENDPOINT, transport: endpoint.transport, headers: { Authorization: 'Bearer t' } })
    await gate.callTool('pc_x', {})
    expect(endpoint.requests[0]?.headers).toEqual({
      ...mcpHeaders({ method: 'tools/call', name: 'pc_x', auditTag: 'execute' }),
      Authorization: 'Bearer t',
    })
  })
})

describe('return cap through the gate', () => {
  it('replaces an oversized result with a resolvable hdl_ handle', async () => {
    const full = `start-${'x'.repeat(50_000)}-end`
    const endpoint = stub(() => rpc(textResult(full)))
    const gate = new MCP2026BridgeGate({ endpoint: ENDPOINT, transport: endpoint.transport })
    const result = await gate.callTool('pc_read_file', {})
    expect(result.status).toBe('ok')
    if (result.status !== 'ok') throw new Error('expected ok')
    expect(result.capped).toBe(true)
    expect(result.fullLength).toBe(full.length)
    expect(result.text.length).toBeLessThanOrEqual(RETURN_CAP)
    expect(result.handle).toMatch(HANDLE_PATTERN)
    expect(result.text).toContain('resolve')
    expect(gate.resolveHandle(result.handle ?? '')).toBe(full)
    expect(gate.capLimit).toBe(RETURN_CAP)
  })

  it('honors a smaller configured cap', async () => {
    const endpoint = stub(() => rpc(textResult('y'.repeat(200))))
    const gate = new MCP2026BridgeGate({ endpoint: ENDPOINT, transport: endpoint.transport, returnCap: 100 })
    const result = await gate.callTool('pc_x', {})
    if (result.status !== 'ok') throw new Error('expected ok')
    expect(result.text.length).toBeLessThanOrEqual(100)
    expect(result.handle).toBeDefined()
    expect(gate.cap('z'.repeat(150)).handle).toBeDefined()
  })

  it('refuses a cap above the hard limit', () => {
    const endpoint = stub(() => rpc({}))
    const { transport } = endpoint
    expect(() => new MCP2026BridgeGate({ endpoint: ENDPOINT, transport, returnCap: RETURN_CAP + 1 })).toThrow(RangeError)
    expect(() => new MCP2026BridgeGate({ endpoint: ENDPOINT, transport, returnCap: 0 })).toThrow(RangeError)
    expect(() => new MCP2026BridgeGate({ endpoint: '', transport })).toThrow(TypeError)
  })
})

describe('result decoding and errors', () => {
  it('joins text blocks, prefers structured content, and flags isError', async () => {
    const endpoint = stub((_request, index) => {
      if (index === 0) return rpc({ content: [{ type: 'text', text: 'a' }, { type: 'image', data: 'x' }, { type: 'text', text: 'b' }] })
      if (index === 1) return rpc({ content: [{ type: 'image', data: 'x' }], structuredContent: { count: 2 } })
      return rpc(textResult('boom', true))
    })
    const gate = new MCP2026BridgeGate({ endpoint: ENDPOINT, transport: endpoint.transport })
    const joined = await gate.callTool('pc_x', {})
    const structured = await gate.callTool('pc_x', {})
    const failed = await gate.callTool('pc_x', {})
    expect(joined.status === 'ok' ? joined.text : '').toBe('a\nb')
    expect(structured.status === 'ok' ? structured.text : '').toBe('{\n  "count": 2\n}')
    expect(failed.status === 'ok' ? failed.isError : undefined).toBe(true)
  })

  it('raises on HTTP and JSON-RPC failures', async () => {
    const http = stub(() => ({ status: 500, body: 'nope' }))
    const gate = new MCP2026BridgeGate({ endpoint: ENDPOINT, transport: http.transport })
    await expect(gate.callTool('pc_x', {})).rejects.toThrow(McpHttpError)
    await expect(gate.callTool('pc_x', {})).rejects.toThrow(expect.objectContaining({ status: 500 }))

    const rpcFailed = stub(() => rpcError(-32602, 'bad arguments'))
    const rpcGate = new MCP2026BridgeGate({ endpoint: ENDPOINT, transport: rpcFailed.transport })
    await expect(rpcGate.callTool('pc_x', {})).rejects.toThrow(McpRpcError)
    await expect(rpcGate.callTool('pc_x', {})).rejects.toThrow(expect.objectContaining({ rpcCode: -32602 }))

    const header = stub(() => rpc(textResult('ok')))
    const strict = new MCP2026BridgeGate({ endpoint: ENDPOINT, transport: header.transport })
    await expect(strict.callTool('bad name', {})).rejects.toThrow(expect.objectContaining({ code: 'E_MCP_HEADER' }))
    expect(header.requests).toHaveLength(0)
  })
})

describe('discovery, search, and routing', () => {
  function catalogStub(count: number) {
    return stub((request) => {
      const body = bodyOf(request) as { method: string }
      if (body.method === 'tools/list') {
        const tools = Array.from({ length: count }, (_unused, index) => ({
          name: index === count - 1 ? 'pc_search_files' : `tool_${index}`,
          description: index === count - 1 ? 'Search files by pattern.' : `Tool number ${index}.`,
        }))
        return rpc(toolsPage(tools, { ttlMs: 60_000, cacheScope: 'private' }))
      }
      return rpc(textResult('ok'))
    })
  }

  it('discovers a sanitized catalog and reports its trust window', async () => {
    const endpoint = catalogStub(3)
    const gate = new MCP2026BridgeGate({ endpoint: ENDPOINT, transport: endpoint.transport, now: () => 10 })
    const discovery = await gate.discoverTools()
    expect(discovery.toolCount).toBe(3)
    expect(discovery.ttlMs).toBe(60_000)
    expect(discovery.expiresAt).toBe(60_010)
    expect(discovery.fetchedAt).toBe(10)
    expect(discovery.sanitized).toBe(0)
    expect(discovery.quarantined).toBe(0)
    expect(discovery.cacheScope).toBe('private')
    expect(endpoint.requests[0]?.headers).toEqual(mcpHeaders({ method: 'tools/list' }))
  })

  it('filters by phrase and bounds the page', async () => {
    const endpoint = catalogStub(9)
    const gate = new MCP2026BridgeGate({ endpoint: ENDPOINT, transport: endpoint.transport })
    const searched = await gate.searchTools('search files')
    expect(searched.matches).toEqual([{ name: 'pc_search_files', description: 'Search files by pattern.' }])
    expect(searched.discovery.toolCount).toBe(9)
    const all = await gate.searchTools('', 4)
    expect(all.matches).toHaveLength(4)
    await expect(gate.searchTools('', 0)).rejects.toThrow(RangeError)
    await expect(gate.searchTools('', 101)).rejects.toThrow(RangeError)
  })

  it('routes against the live surface at the 16-tool boundary', async () => {
    const small = new MCP2026BridgeGate({ endpoint: ENDPOINT, transport: catalogStub(16).transport })
    expect((await small.plan([{ tool: 'a' }])).tier).toBe('direct_tool_call')
    const large = new MCP2026BridgeGate({ endpoint: ENDPOINT, transport: catalogStub(17).transport })
    expect((await large.plan([{ tool: 'a' }])).tier).toBe('tool_search_only')
    expect((await large.plan([{ tool: 'a' }, { tool: 'b' }], true)).auditStage).toBe('dag')
  })
})
