import { describe, expect, it } from 'vitest'
import { TOOL_COUNT_THRESHOLD, RoutingError, route, stageForTier } from '../src/router.ts'

describe('route', () => {
  it('answers a single call directly at the 16-tool boundary', () => {
    expect(TOOL_COUNT_THRESHOLD).toBe(16)
    expect(route({ calls: [{ tool: 'a' }] }, 16)).toEqual({
      tier: 'direct_tool_call',
      auditStage: 'execute',
      reason: 'single-call-small-surface',
      toolCount: 16,
      callCount: 1,
    })
    expect(route({ calls: [{ tool: 'a' }] }, 0).tier).toBe('direct_tool_call')
  })

  it('searches first one tool above the boundary', () => {
    expect(route({ calls: [{ tool: 'a' }] }, 17)).toEqual({
      tier: 'tool_search_only',
      auditStage: 'search',
      reason: 'single-call-large-surface',
      toolCount: 17,
      callCount: 1,
    })
    expect(route({ calls: [{ tool: 'a' }] }, 656).tier).toBe('tool_search_only')
  })

  it('routes a chain to code mode', () => {
    expect(route({ calls: [{ tool: 'a' }, { tool: 'b' }] }, 4)).toEqual({
      tier: 'code_mode',
      auditStage: 'sptc',
      reason: 'chain',
      toolCount: 4,
      callCount: 2,
    })
  })

  it('routes a fan-out to code mode with the dag tag', () => {
    const decision = route({ calls: [{ tool: 'a' }, { tool: 'b' }, { tool: 'c' }], parallel: true }, 656)
    expect(decision.tier).toBe('code_mode')
    expect(decision.auditStage).toBe('dag')
    expect(decision.reason).toBe('fan-out')
    expect(decision.callCount).toBe(3)
  })

  it('rejects shapes it cannot classify', () => {
    expect(() => route({ calls: [] }, 4)).toThrow(RoutingError)
    expect(() => route({ calls: [{ tool: 'a' }] }, -1)).toThrow(RoutingError)
    expect(() => route({ calls: [{ tool: 'a' }] }, 1.5)).toThrow(RoutingError)
    expect(() => route({ calls: [] }, 4)).toThrow(expect.objectContaining({ code: 'E_ROUTING' }))
  })

  it('maps tiers to audit stages', () => {
    expect(stageForTier('direct_tool_call')).toBe('execute')
    expect(stageForTier('tool_search_only')).toBe('search')
    expect(stageForTier('code_mode')).toBe('sptc')
  })
})
