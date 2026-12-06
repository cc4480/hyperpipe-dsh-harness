import { describe, expect, it } from 'vitest'
import { MCP2026BridgeGate } from '../src/gate.ts'
import { AlreadyResumedError, MrtrCoordinator, inputRequiredOf, isInputRequired } from '../src/mrtr.ts'
import { bodyOf, rpc, stub, textResult } from './support/stub.ts'

describe('isInputRequired', () => {
  it('detects every input_required spelling', () => {
    expect(isInputRequired({ inputRequired: { prompt: 'yes?' } })).toBe(true)
    expect(isInputRequired({ input_required: { prompt: 'yes?' } })).toBe(true)
    expect(isInputRequired({ type: 'input_required' })).toBe(true)
    expect(isInputRequired({ content: [] })).toBe(false)
    expect(isInputRequired(null)).toBe(false)
    expect(isInputRequired([1])).toBe(false)
    expect(inputRequiredOf({ inputRequired: { prompt: 'a' } })).toEqual({ prompt: 'a' })
    expect(inputRequiredOf({ input_required: { prompt: 'b' } })).toEqual({ prompt: 'b' })
    expect(inputRequiredOf({ type: 'input_required', prompt: 'c' })).toEqual({ type: 'input_required', prompt: 'c' })
    expect(inputRequiredOf({ content: [] })).toBeUndefined()
  })
})

describe('gate pauses on input_required', () => {
  it('returns a paused state instead of executing', async () => {
    const endpoint = stub(() => rpc({
      content: [{ type: 'text', text: 'needs approval' }],
      inputRequired: { prompt: 'Approve pc_edit_hashline?', requestId: 'r-1' },
    }))
    const gate = new MCP2026BridgeGate({ endpoint: 'http://127.0.0.1:8790/mcp', transport: endpoint.transport, now: () => 1_000 })
    const result = await gate.callTool('pc_edit_hashline', { path: '/tmp/a.ts', pos: '12#AB' }, { auditStage: 'paste' })
    expect(result.status).toBe('paused')
    if (result.status !== 'paused') throw new Error('expected a pause')
    expect(result.pause).toMatchObject({
      status: 'paused',
      seq: 0,
      tool: 'pc_edit_hashline',
      arguments: { path: '/tmp/a.ts', pos: '12#AB' },
      inputRequired: { prompt: 'Approve pc_edit_hashline?', requestId: 'r-1' },
      auditStage: 'paste',
      pausedAt: 1_000,
    })
    expect(result.pause.resumeId).toMatch(/^mrtr_0_/)
    expect(endpoint.requests).toHaveLength(1)
    expect(gate.pauses.pending()).toHaveLength(1)
  })

  it('numbers successive pauses and resumes each exactly once', async () => {
    const endpoint = stub((_request, index) => {
      if (index === 0) return rpc({ type: 'input_required', prompt: 'first?' })
      if (index === 1) return rpc({ input_required: { prompt: 'second?' } })
      return rpc(textResult(`replayed ${index}`))
    })
    const gate = new MCP2026BridgeGate({ endpoint: 'http://127.0.0.1:8790/mcp', transport: endpoint.transport })
    const first = await gate.callTool('pc_a', { n: 1 }, { auditStage: 'sptc' })
    const second = await gate.callTool('pc_b', { n: 2 })
    expect(first.status).toBe('paused')
    expect(second.status).toBe('paused')
    if (first.status !== 'paused' || second.status !== 'paused') throw new Error('expected pauses')
    expect(first.pause.seq).toBe(0)
    expect(second.pause.seq).toBe(1)
    expect(gate.pauses.pending().map(pause => pause.seq)).toEqual([0, 1])

    const resumed = await gate.resume(first.pause)
    expect(resumed.status).toBe('ok')
    if (resumed.status !== 'ok') throw new Error('expected ok')
    expect(resumed.text).toBe('replayed 2')
    const replayed = endpoint.requests[2]
    expect(replayed?.headers['X-Audit-Tag']).toBe('codemode.sptc')
    expect(bodyOf(replayed!)).toEqual({
      jsonrpc: '2.0',
      id: 3,
      method: 'tools/call',
      params: { name: 'pc_a', arguments: { n: 1 } },
    })
    expect(gate.pauses.pending().map(pause => pause.seq)).toEqual([1])
    expect(gate.pauses.isSettled(0)).toBe(true)
    await expect(gate.resume(first.pause)).rejects.toThrow(AlreadyResumedError)
    await expect(gate.resume(first.pause)).rejects.toThrow(expect.objectContaining({ code: 'E_ALREADY_RESUMED' }))
    expect(endpoint.requests).toHaveLength(3)
  })
})

describe('MrtrCoordinator', () => {
  it('keeps a ledger of open pauses only', () => {
    const coordinator = new MrtrCoordinator(() => 5)
    const pause = coordinator.pause('tool', { a: 1 }, { prompt: 'x' }, 'execute')
    expect(pause.resumeId).toBe('mrtr_0_5')
    expect(coordinator.get(0)).toEqual(pause)
    expect(coordinator.claim(0)).toEqual(pause)
    expect(coordinator.get(0)).toBeUndefined()
    expect(coordinator.pending()).toEqual([])
    expect(() => coordinator.claim(0)).toThrow(AlreadyResumedError)
    expect(() => coordinator.claim(99)).toThrow(AlreadyResumedError)
  })
})
