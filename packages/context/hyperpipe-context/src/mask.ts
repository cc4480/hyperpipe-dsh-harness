/**
 * Durable epoch-boundary observation masking.
 *
 * A decision is recorded only on the first step of an epoch, cites the exact
 * current tool-result surface nodes it shadows, and is applied on every later
 * derivation by {@link file://./projection.ts}. The placeholder text is a pure
 * function of the cited node, so replay, resume, and a repeated decision stay
 * byte-identical.
 */

import { createHash } from 'node:crypto'
import type { Session, SessionEvent, SessionSeq } from '@deepseek-ai/dsh-session'
import type { ResolvedConfig } from './config.ts'
import { contentChars } from './measure.ts'

/** Durable session event type carrying one masking decision. */
export const MASK_EVENT_TYPE = 'hyperpipe/context-mask' as const

/** One masked tool-result surface node and its stable placeholder handle. */
export interface MaskTarget {
  /** Current message-producing event whose content is masked. */
  seq: SessionSeq
  /** Stable opaque handle rendered in the placeholder and reusable for re-reads. */
  handle: string
}

/** Payload of one durable masking decision. */
export interface ContextMaskData {
  /** Zero-based epoch that owned the boundary turn. */
  epoch: number
  /** First turn of the epoch whose pre-step recorded this decision. */
  boundaryTurn: number
  /** Completed turns kept verbatim at decision time. */
  keepRecent: number
  /** Masked surface nodes, in current surface order. */
  targets: MaskTarget[]
}

declare module '@deepseek-ai/dsh-session/types' {
  interface SessionEventMap {
    /**
     * Replace cited old tool-observation nodes with stable masked placeholders.
     * Targets name unique current tool/result surface nodes in strictly increasing
     * sequence order. The message nodes and call identities remain unchanged.
     * @messageProjection
     */
    'hyperpipe/context-mask': ContextMaskData
  }
}

/** One planned boundary decision, before it is recorded. */
export interface MaskPlan {
  /** Zero-based epoch owning the boundary turn. */
  readonly epoch: number
  /** Masked surface nodes in surface order. */
  readonly targets: readonly MaskTarget[]
}

/** One landed boundary decision plus its accounting. */
export interface MaskDecision extends MaskPlan {
  /** Durable event backing this decision. */
  readonly event: SessionEvent<'hyperpipe/context-mask'>
  /** Characters the placeholders remove from the request. */
  readonly maskedCharsSaved: number
}

/**
 * Derive the stable opaque handle used as the masked observation identity.
 * @param seq - durable sequence of the masked surface node.
 * @returns `hdl_` plus ten lowercase hexadecimal characters.
 */
export function observationHandle(seq: SessionSeq): string {
  const digest = createHash('sha256')
    .update(`hyperpipe:observation:${String(seq)}`)
    .digest('hex')
    .slice(0, 10)
  return `hdl_${digest}`
}

/**
 * Render the stable placeholder for one masked observation.
 *
 * The text has no timestamps and no per-turn counters; only the durable
 * decision epoch and the node-derived handle appear.
 * @param handle - stable opaque observation handle.
 * @param epoch - epoch whose boundary masked the content.
 * @returns the placeholder text.
 */
export function maskPlaceholder(handle: string, epoch: number): string {
  return `<masked_observation handle="${handle}" epoch="${String(epoch)}"/> `
    + 'Old tool output was replaced by this stable placeholder at a fixed epoch boundary to keep the request prefix cache warm. '
    + 'Re-run the tool if the content is still needed.'
}

/**
 * Epoch index owning a one-based turn number.
 * @param turn - one-based turn number.
 * @param epochInterval - turns per epoch.
 * @returns zero-based epoch index.
 */
export function epochForTurn(turn: number, epochInterval: number): number {
  return Math.floor((turn - 1) / epochInterval)
}

/**
 * Whether a turn opens a new epoch.
 *
 * @param turn - one-based turn number about to prepare its first step.
 * @param epochInterval - positive turns per epoch.
 * @returns true only on turns `2, 1 + epochInterval, 1 + 2 * epochInterval, ...`.
 */
export function isEpochBoundary(turn: number, epochInterval: number): boolean {
  return turn > 1 && (turn - 1) % epochInterval === 0
}

/** Collect node sequences already masked by earlier durable decisions. */
function maskedSeqs(session: Session): Set<SessionSeq> {
  const masked = new Set<SessionSeq>()
  for (const event of session.snapshotEvents()) {
    if (event.type !== MASK_EVENT_TYPE) continue
    for (const target of event.data.targets) masked.add(target.seq)
  }
  return masked
}

/**
 * Plan the observation mask for one epoch boundary.
 *
 * Turns 1..`boundaryTurn - keepRecent` are eligible. Active turns are never
 * masked, and a non-boundary turn never plans a change, so the request tail
 * stays untouched between fixed epoch boundaries.
 * @param session - session whose current surface is scanned.
 * @param turn - one-based turn number about to prepare its first step.
 * @param config - validated policy.
 * @returns a plan when this turn is an epoch boundary with newly eligible
 *   observations, otherwise `undefined`.
 */
export function planEpochMask(
  session: Session,
  turn: number,
  config: Pick<ResolvedConfig, 'keepRecent' | 'epochInterval'>,
): MaskPlan | undefined {
  if (!Number.isSafeInteger(turn) || turn < 1) {
    throw new TypeError(`hyperpipe-context: turn must be a positive safe integer, got ${String(turn)}`)
  }
  if (!isEpochBoundary(turn, config.epochInterval)) return undefined
  const masked = maskedSeqs(session)
  const firstKeptTurn = turn - config.keepRecent
  const targets: MaskTarget[] = []
  for (const seq of session.surface.nodes) {
    const event = session.eventAt(seq)
    if (event?.type !== 'tool/result') continue
    // The active turn has no observations yet; strict inequality keeps the
    // configured number of completed turns fully verbatim.
    if (event.data.turn >= firstKeptTurn) continue
    if (masked.has(seq)) continue
    targets.push({ seq, handle: observationHandle(seq) })
  }
  if (targets.length === 0) return undefined
  return { epoch: epochForTurn(turn, config.epochInterval), targets }
}

/**
 * Plan and durably record one epoch-boundary observation mask.
 *
 * Idempotent: replaying the same boundary after the decision landed finds no
 * newly eligible nodes and appends nothing.
 * @param session - live session receiving the decision.
 * @param turn - one-based turn number about to prepare its first step.
 * @param config - validated policy.
 * @returns the landed decision, or `undefined` when nothing changed.
 */
export function applyEpochMask(
  session: Session,
  turn: number,
  config: Pick<ResolvedConfig, 'keepRecent' | 'epochInterval' | 'maskObservations'>,
): MaskDecision | undefined {
  if (!config.maskObservations) return undefined
  const plan = planEpochMask(session, turn, config)
  if (plan === undefined) return undefined
  let maskedCharsSaved = 0
  for (const target of plan.targets) {
    // Current surface nodes index the durable log; the plan verified the type.
    // oxlint-disable-next-line typescript/no-non-null-assertion
    const source = session.eventAt(target.seq)!
    if (source.type !== 'tool/result') continue
    // oxlint-disable-next-line typescript/no-non-null-assertion -- tool/result always derives a message
    const message = session.deriveEventMessage(source)!
    maskedCharsSaved += contentChars(message.content)
    maskedCharsSaved -= contentChars([{ type: 'text', text: maskPlaceholder(target.handle, plan.epoch) }])
  }
  const event = session.append(MASK_EVENT_TYPE, {
    epoch: plan.epoch,
    boundaryTurn: turn,
    keepRecent: config.keepRecent,
    targets: [...plan.targets],
  })
  return { event, epoch: plan.epoch, targets: plan.targets, maskedCharsSaved }
}

/**
 * Count the distinct observation nodes masked by durable decisions.
 * @param session - session to inspect.
 * @returns the size of the masked node union.
 */
export function maskedObservationCount(session: Session): number {
  return maskedSeqs(session).size
}
