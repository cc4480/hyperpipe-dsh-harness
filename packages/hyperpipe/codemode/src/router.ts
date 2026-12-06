/**
 * The 3-tier adaptive router: a small surface answers a single call directly,
 * a large surface searches first, and chains or fan-outs run as code mode.
 * @module @deepseek-ai/dsh-hyperpipe-codemode/router
 */

import type { JsonValue } from '@deepseek-ai/dsh-util-values'
import type { AuditStage } from './protocol.ts'
import type { RouteDecision, RouteTier } from './types.ts'

/** Largest tool surface that still answers a single call directly. */
export const TOOL_COUNT_THRESHOLD = 16

/** One call the model intends to make. */
export interface RoutingCall {
  readonly tool: string
  readonly arguments?: Record<string, JsonValue>
}

/** The request shape the router classifies. */
export interface RoutingRequest {
  readonly calls: readonly RoutingCall[]
  /** True when the calls are independent and may run together. */
  readonly parallel?: boolean
}

/** The router rejected a request shape it cannot classify. */
export class RoutingError extends Error {
  /** Stable error code for callers and tests. */
  readonly code = 'E_ROUTING'

  /**
   * @param message - what about the shape is invalid.
   */
  constructor(message: string) {
    super(message)
    this.name = 'RoutingError'
  }
}

const STAGE_FOR_TIER: Record<RouteTier, AuditStage> = {
  direct_tool_call: 'execute',
  tool_search_only: 'search',
  code_mode: 'sptc',
}

/**
 * Pick the execution tier for one request shape.
 * @param request - the calls the model intends to make.
 * @param toolCount - number of tools the current catalog exposes.
 * @returns the tier, its audit stage, and why it was chosen.
 * @throws RoutingError on an empty request or a non-integer surface size.
 */
export function route(request: RoutingRequest, toolCount: number): RouteDecision {
  if (!Number.isInteger(toolCount) || toolCount < 0) {
    throw new RoutingError(`toolCount must be a non-negative integer, got ${String(toolCount)}`)
  }
  const callCount = request.calls.length
  if (callCount === 0) throw new RoutingError('a routing request needs at least one call')
  if (callCount > 1) {
    const parallel = request.parallel === true
    return {
      tier: 'code_mode',
      auditStage: parallel ? 'dag' : STAGE_FOR_TIER.code_mode,
      reason: parallel ? 'fan-out' : 'chain',
      toolCount,
      callCount,
    }
  }
  if (toolCount <= TOOL_COUNT_THRESHOLD) {
    return { tier: 'direct_tool_call', auditStage: STAGE_FOR_TIER.direct_tool_call, reason: 'single-call-small-surface', toolCount, callCount }
  }
  return { tier: 'tool_search_only', auditStage: STAGE_FOR_TIER.tool_search_only, reason: 'single-call-large-surface', toolCount, callCount }
}

/**
 * The audit stage a tier's own client-side work carries.
 * @param tier - the routed tier.
 * @returns the stage to tag on the MCP request.
 */
export function stageForTier(tier: RouteTier): AuditStage {
  return STAGE_FOR_TIER[tier]
}
