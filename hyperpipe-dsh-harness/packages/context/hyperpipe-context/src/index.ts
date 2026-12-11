/**
 * HyperPipe request-context policy: a byte-frozen system prefix, epoch-boundary
 * observation masking, and untrusted tool-output envelopes.
 *
 * The plugin contributes no system-prompt text of its own. It verifies the
 * committed system prefix every step (`systemPrefixVariants` must stay at
 * `1`), records observation masks only on fixed epoch boundaries so the KV
 * prefix cache stays warm between them, and envelops tool output before it is
 * logged as a model-visible `tool/result`.
 *
 * @module @deepseek-ai/dsh-hyperpipe-context
 */

import { Context, Service } from '@deepseek-ai/cordis'
import type { PreStepDecision } from '@deepseek-ai/dsh-agent'
import type {} from '@deepseek-ai/dsh-tools'
import type { PostToolDecision, ToolExecutionResult } from '@deepseek-ai/dsh-tools'
import type { Session } from '@deepseek-ai/dsh-session'
import { Config, resolveConfig, type Config as HyperpipeContextOptions, type ResolvedConfig } from './config.ts'
import { applyEpochMask } from './mask.ts'
import { PrefixGuard } from './prefix.ts'
import { hyperpipeMaskProjection } from './projection.ts'
import { wrapUntrustedContent } from './untrusted.ts'

/** Cordis plugin name used by loader diagnostics. */
export const name = 'hyperpipe-context'

/** Public, immutable counter surface for one session. */
export interface SessionContextStats {
  /** Digest of the currently committed system prefix, or `undefined` before one is committed. */
  readonly systemPrefixSha: string | undefined
  /** Distinct system-prefix digests observed in the current generation; the invariant is `1`. */
  readonly systemPrefixVariants: number
  /** Pre-step verifications that saw a committed system prefix. */
  readonly systemPrefixVerifications: number
  /** Legitimate head replacements (compaction rebuild) that started a new generation. */
  readonly systemPrefixResets: number
  /** Forbidden dynamic markers currently present in the system prefix. */
  readonly dynamicSystemMarkers: number
  /** Durable epoch-boundary mask decisions recorded for this session. */
  readonly maskEvents: number
  /** Distinct observation nodes masked so far. */
  readonly maskedObservations: number
  /** Characters removed from the request by those masks. */
  readonly maskedCharsSaved: number
  /** Tool results enveloped as untrusted output. */
  readonly untrustedWrapped: number
}

interface MutableSessionStats {
  systemPrefixSha: string | undefined
  systemPrefixVariants: number
  systemPrefixVerifications: number
  systemPrefixResets: number
  dynamicSystemMarkers: number
  maskEvents: number
  maskedObservations: number
  maskedCharsSaved: number
  untrustedWrapped: number
}

function emptyStats(): MutableSessionStats {
  return {
    systemPrefixSha: undefined,
    systemPrefixVariants: 0,
    systemPrefixVerifications: 0,
    systemPrefixResets: 0,
    dynamicSystemMarkers: 0,
    maskEvents: 0,
    maskedObservations: 0,
    maskedCharsSaved: 0,
    untrustedWrapped: 0,
  }
}

declare module '@deepseek-ai/cordis' {
  interface Context {
    hyperpipeContext: HyperpipeContext
  }
}

/** HyperPipe epoch context service. */
export class HyperpipeContext extends Service {
  /** The session store whose projections this plugin extends. */
  static inject = ['sessions']

  /** Schemastery validation for {@link HyperpipeContextOptions}. */
  static Config = Config

  /** Resolved immutable policy. */
  readonly config: ResolvedConfig

  private readonly prefixGuard = new PrefixGuard()
  private readonly sessionStats = new WeakMap<Session, MutableSessionStats>()

  constructor(ctx: Context, config: HyperpipeContextOptions = {}) {
    super(ctx, 'hyperpipeContext')
    this.config = resolveConfig(config)
    this.ctx.sessions.registerMessageProjection(hyperpipeMaskProjection)
    this.ctx.on('agent/pre-step', async ({ agent, turn, step, signal }, next): Promise<PreStepDecision> => {
      // Mask exactly once per turn, at its first step, and only when that
      // turn opens a fixed epoch boundary. Every other step is untouched.
      if (step === 1 && !signal.aborted) this.maskBoundary(agent.session, turn)
      this.observePrefix(agent.session)
      return next()
    })
    this.ctx.on('tools/post-execute', async (exec, result, next): Promise<PostToolDecision> => {
      const decision = await next()
      if (!this.config.wrapUntrustedOutput) return decision
      const wrapped = wrapDecision(result, decision)
      if (wrapped === undefined) return decision
      const session = exec.agent?.session
      if (session !== undefined) this.statsFor(session).untrustedWrapped += 1
      return wrapped
    })
  }

  /**
   * Read the current immutable counters for one session.
   * @param session - session to inspect.
   * @returns a detached snapshot of the session's policy counters.
   */
  stats(session: Session): SessionContextStats {
    return { ...this.statsFor(session) }
  }

  private statsFor(session: Session): MutableSessionStats {
    const existing = this.sessionStats.get(session)
    if (existing !== undefined) return existing
    const created = emptyStats()
    this.sessionStats.set(session, created)
    return created
  }

  private maskBoundary(session: Session, turn: number): void {
    const decision = applyEpochMask(session, turn, this.config)
    if (decision === undefined) return
    const stats = this.statsFor(session)
    stats.maskEvents += 1
    stats.maskedObservations += decision.targets.length
    stats.maskedCharsSaved += decision.maskedCharsSaved
  }

  private observePrefix(session: Session): void {
    const observation = this.prefixGuard.observe(session, this.config.strictFrozenPrefix)
    const stats = this.statsFor(session)
    stats.systemPrefixSha = observation.sha
    stats.systemPrefixVariants = observation.variants
    stats.systemPrefixVerifications = observation.verifications
    stats.systemPrefixResets = observation.resets
    stats.dynamicSystemMarkers = observation.dynamicMarkers
  }
}

/**
 * Envelope accepted tool output without changing an explicit replacement value.
 * @param result - normalized dispatch outcome.
 * @param decision - accepted, replaced, or blocked post-execute decision.
 * @returns the wrapped decision, or `undefined` when the content was already enveloped.
 */
function wrapDecision(
  result: Readonly<ToolExecutionResult>,
  decision: PostToolDecision,
): PostToolDecision | undefined {
  if (decision.kind === 'block') {
    const feedback = wrapUntrustedContent(decision.feedback)
    return feedback === undefined ? undefined : { ...decision, feedback }
  }
  if (decision.content !== undefined) {
    const content = wrapUntrustedContent(decision.content)
    return content === undefined ? undefined : { ...decision, content }
  }
  if (Object.hasOwn(decision, 'value')) return undefined
  const content = wrapUntrustedContent(result.content)
  return content === undefined ? undefined : { kind: 'accept', content }
}

export { Config, DEFAULTS, resolveConfig } from './config.ts'
export type { Config as HyperpipeContextConfig, ResolvedConfig } from './config.ts'
export {
  applyEpochMask,
  epochForTurn,
  isEpochBoundary,
  MASK_EVENT_TYPE,
  maskPlaceholder,
  maskedObservationCount,
  observationHandle,
  planEpochMask,
} from './mask.ts'
export type { ContextMaskData, MaskDecision, MaskPlan, MaskTarget } from './mask.ts'
export { hyperpipeMaskProjection, maskObservationMessage } from './projection.ts'
export { PrefixGuard, systemPrefixOf } from './prefix.ts'
export type { PrefixObservation } from './prefix.ts'
export {
  isUntrustedWrapped,
  UNTRUSTED_HANDLE_PATTERN,
  UNTRUSTED_TOOL_OUTPUT_TAG,
  untrustedHandle,
  wrapUntrustedContent,
  wrapUntrustedText,
} from './untrusted.ts'
export { contentChars, messageChars, messagesChars } from './measure.ts'

export default HyperpipeContext
