/**
 * Frozen system-prefix invariant.
 *
 * The model-visible system prompt is append-only in DSH: the first committed
 * system message keeps its sequence and bytes while later contributions append
 * new messages. This guard digests the contiguous system-role prefix, counts
 * every verification, and treats a replaced head (compaction rebuild) as a new
 * generation rather than drift.
 */

import { createHash } from 'node:crypto'
import type { Session, SessionSeq } from '@deepseek-ai/dsh-session'

/** Narrow markers that never belong in a byte-frozen system prefix. */
const DYNAMIC_MARKERS: readonly { readonly pattern: RegExp; readonly label: string }[] = [
  { pattern: /\b\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/u, label: 'ISO timestamp' },
  { pattern: /\bTime sampled\b/u, label: 'per-step time sample' },
  { pattern: /\bElapsed since\b/u, label: 'elapsed-time reading' },
  { pattern: /\bturn\s+\d+\s*,?\s*step\s+\d+/iu, label: 'per-turn counter' },
]

/** One verified system-prefix observation. */
export interface PrefixObservation {
  /** Digest of the contiguous system-role prefix, or `undefined` before one is committed. */
  readonly sha: string | undefined
  /** Sequence of the first system message, or `undefined` before one is committed. */
  readonly seq: SessionSeq | undefined
  /** Distinct prefix digests seen in the current generation (should stay `1`). */
  readonly variants: number
  /** Verify calls that observed a committed prefix. */
  readonly verifications: number
  /** Legitimate head replacements (compaction rebuild) that started a new generation. */
  readonly resets: number
  /** Dynamic markers found in the current prefix text. */
  readonly dynamicMarkers: number
}

interface MutablePrefixStats {
  sha: string | undefined
  seq: SessionSeq | undefined
  variants: number
  verifications: number
  resets: number
  dynamicMarkers: number
}

interface CommittedPrefix {
  readonly seq: SessionSeq
  readonly sha: string
  readonly dynamicMarkers: number
}

function digestTexts(texts: readonly string[]): string {
  return createHash('sha256').update(texts.join('\u0000')).digest('hex')
}

function countDynamicMarkers(text: string): number {
  let count = 0
  for (const marker of DYNAMIC_MARKERS) if (marker.pattern.test(text)) count += 1
  return count
}

/**
 * Read the contiguous system-role prefix committed on the session surface.
 * @param session - session to inspect.
 * @returns the first system sequence, its digest, and dynamic-marker count, or `undefined`.
 */
export function systemPrefixOf(session: Session): CommittedPrefix | undefined {
  const texts: string[] = []
  let seq: SessionSeq | undefined
  for (const node of session.surface.nodes) {
    const event = session.eventAt(node)
    if (event?.type !== 'system/message') break
    const message = session.deriveEventMessage(event)
    if (message?.role !== 'system') continue
    seq ??= node
    for (const block of message.content) if (block.type === 'text') texts.push(block.text)
  }
  if (seq === undefined) return undefined
  return { seq, sha: digestTexts(texts), dynamicMarkers: countDynamicMarkers(texts.join('\n')) }
}

/**
 * Verify the frozen system prefix of one session.
 *
 * The first observation establishes the generation. Later observations must
 * keep the same head sequence and digest; a replaced head starts a new
 * generation, while a changed digest under the same head is drift and throws
 * when `strict` is set.
 */
export class PrefixGuard {
  private readonly stats = new WeakMap<Session, MutablePrefixStats>()

  private statsFor(session: Session): MutablePrefixStats {
    const existing = this.stats.get(session)
    if (existing !== undefined) return existing
    const created: MutablePrefixStats = {
      sha: undefined,
      seq: undefined,
      variants: 0,
      verifications: 0,
      resets: 0,
      dynamicMarkers: 0,
    }
    this.stats.set(session, created)
    return created
  }

  /**
   * Observe and verify the session's frozen system prefix.
   * @param session - session whose committed surface is read.
   * @param strict - whether drift or dynamic markers throw instead of being counted.
   * @returns the latest immutable observation.
   * @throws when `strict` and the prefix drifted or contains a dynamic marker.
   */
  observe(session: Session, strict = false): PrefixObservation {
    const stats = this.statsFor(session)
    const prefix = systemPrefixOf(session)
    if (prefix === undefined) return snapshot(stats)
    stats.verifications += 1
    if (stats.sha === undefined || stats.seq === undefined) {
      stats.sha = prefix.sha
      stats.seq = prefix.seq
      stats.variants = 1
    } else if (prefix.seq !== stats.seq) {
      // Compaction and other legitimate rebuilds replace the head; that is a
      // new frozen generation, not drift in the committed one.
      stats.resets += 1
      stats.sha = prefix.sha
      stats.seq = prefix.seq
      stats.variants = 1
    } else if (prefix.sha !== stats.sha) {
      stats.variants += 1
      stats.sha = prefix.sha
    }
    stats.dynamicMarkers = prefix.dynamicMarkers
    if (strict && stats.variants > 1) {
      throw new Error(
        `hyperpipe-context: frozen system prefix changed during the session (${String(stats.variants)} variants, sha ${stats.sha ?? 'none'})`,
      )
    }
    if (strict && stats.dynamicMarkers > 0) {
      throw new Error(
        `hyperpipe-context: frozen system prefix contains ${String(stats.dynamicMarkers)} dynamic marker(s); keep timestamps and route tags out of the system message`,
      )
    }
    return snapshot(stats)
  }
}

function snapshot(stats: MutablePrefixStats): PrefixObservation {
  return {
    sha: stats.sha,
    seq: stats.seq,
    variants: stats.variants,
    verifications: stats.verifications,
    resets: stats.resets,
    dynamicMarkers: stats.dynamicMarkers,
  }
}
