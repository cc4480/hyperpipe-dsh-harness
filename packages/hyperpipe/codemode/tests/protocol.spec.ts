import { describe, expect, it } from 'vitest'
import {
  AUDIT_TAG_PREFIX,
  MCP_PROTOCOL_VERSION,
  McpHeaderError,
  McpProtocolError,
  McpRpcError,
  auditStageOf,
  auditTag,
  jsonRpcRequest,
  mcpHeaders,
  parseJsonRpcResponse,
} from '../src/protocol.ts'

describe('mcpHeaders', () => {
  it('carries the exact SEP-2243 set for a tool call', () => {
    expect(mcpHeaders({ method: 'tools/call', name: 'pc_read_file', auditTag: 'execute' })).toEqual({
      'Content-Type': 'application/json',
      'Accept': 'application/json, text/event-stream',
      'MCP-Protocol-Version': '2026-07-28',
      'Mcp-Method': 'tools/call',
      'Mcp-Name': 'pc_read_file',
      'X-Audit-Tag': 'codemode.execute',
    })
  })

  it('declares the protocol version on a discovery request and names no tool', () => {
    expect(mcpHeaders({ method: 'tools/list' })).toEqual({
      'Content-Type': 'application/json',
      'Accept': 'application/json, text/event-stream',
      'MCP-Protocol-Version': '2026-07-28',
      'Mcp-Method': 'tools/list',
    })
  })

  it('tags every bridge stage', () => {
    const stages = ['search', 'execute', 'sptc', 'paste', 'dag'] as const
    expect(stages.map(stage => mcpHeaders({ method: 'tools/call', name: 'x', auditTag: stage })['X-Audit-Tag']))
      .toEqual(['codemode.search', 'codemode.execute', 'codemode.sptc', 'codemode.paste', 'codemode.dag'])
  })

  it('refuses a tool name that could split or forge a header', () => {
    expect(() => mcpHeaders({ method: 'tools/call', name: 'bad name' })).toThrow(McpHeaderError)
    expect(() => mcpHeaders({ method: 'tools/call', name: 'ok\r\nX-Injected: 1' })).toThrow(McpHeaderError)
    expect(() => mcpHeaders({ method: 'tools/call', name: 'a'.repeat(129) })).toThrow(McpHeaderError)
  })
})

describe('audit tags', () => {
  it('formats and parses codemode stages', () => {
    expect(auditTag('paste')).toBe('codemode.paste')
    expect(auditStageOf('codemode.paste')).toBe('paste')
    expect(auditStageOf('codemode.nope')).toBeUndefined()
    expect(auditStageOf('other.paste')).toBeUndefined()
    expect(AUDIT_TAG_PREFIX).toBe('codemode')
    expect(MCP_PROTOCOL_VERSION).toBe('2026-07-28')
  })
})

describe('JSON-RPC envelopes', () => {
  it('omits params when the method takes none', () => {
    expect(jsonRpcRequest('ping', 7)).toEqual({ jsonrpc: '2.0', id: 7, method: 'ping' })
    expect(jsonRpcRequest('tools/call', 8, { name: 'x', arguments: {} })).toEqual({
      jsonrpc: '2.0',
      id: 8,
      method: 'tools/call',
      params: { name: 'x', arguments: {} },
    })
  })

  it('surfaces server errors and malformed bodies', () => {
    expect(() => parseJsonRpcResponse('not json')).toThrow(McpProtocolError)
    expect(() => parseJsonRpcResponse('[1]')).toThrow(McpProtocolError)
    expect(() => parseJsonRpcResponse('null')).toThrow(McpProtocolError)
    expect(() => parseJsonRpcResponse(JSON.stringify({ jsonrpc: '2.0', error: { code: -32601, message: 'no method' } }))).toThrow(McpRpcError)
    expect(() => parseJsonRpcResponse(JSON.stringify({ jsonrpc: '2.0', error: { code: -32601, message: 'no method', data: { x: 1 } } })))
      .toThrow(expect.objectContaining({ rpcCode: -32601, data: { x: 1 } }))
    expect(parseJsonRpcResponse(JSON.stringify({ jsonrpc: '2.0', result: { tools: [] } })).result).toEqual({ tools: [] })
  })
})
