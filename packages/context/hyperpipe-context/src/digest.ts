/**
 * Digest helpers for system-prefix accounting.
 *
 * The frozen prefix must not depend on any reader of session history, so the
 * per-message digest is computed where the message is committed (the
 * projection fold) and combined later from those stored digests.
 */

import { createHash } from 'node:crypto'
import type { SystemMessage } from '@deepseek-ai/dsh-llm'

/** Narrow markers that never belong in a byte-frozen system prefix. */
const DYNAMIC_MARKERS: readonly { readonly pattern: RegExp; readonly label: string }[] = [
  { pattern: /\b\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/u, label: 'ISO timestamp' },
  { pattern: /\bTime sampled\b/u, label: 'per-step time sample' },
  { pattern: /\bElapsed since\b/u, label: 'elapsed-time reading' },
  { pattern: /\bturn\s+\d+\s*,?\s*step\s+\d+/iu, label: 'per-turn counter' },
]

/**
 * Concatenated text of one system message, used for both digest and marker scan.
 * @param message - system message whose text blocks are concatenated.
 * @returns text blocks joined by a NUL separator.
 */
export function systemTextOf(message: SystemMessage): string {
  return message.content.map(block => block.type === 'text' ? block.text : '').join('\u0000')
}

/**
 * Count distinct dynamic-context markers in one system message.
 * @param text - system message text to scan.
 * @returns number of distinct dynamic markers present.
 */
export function countDynamicMarkers(text: string): number {
  let count = 0
  for (const marker of DYNAMIC_MARKERS) if (marker.pattern.test(text)) count += 1
  return count
}

/**
 * SHA-256 of one committed system message.
 * @param message - committed system message to digest.
 * @returns lowercase hexadecimal SHA-256 digest.
 */
export function systemMessageSha(message: SystemMessage): string {
  return createHash('sha256').update(systemTextOf(message)).digest('hex')
}

/**
 * SHA-256 over the ordered per-message digests of a contiguous system prefix.
 * @param shas - ordered per-message digests.
 * @returns lowercase hexadecimal SHA-256 digest over the joined digests.
 */
export function combineSystemShas(shas: readonly string[]): string {
  return createHash('sha256').update(shas.join('\u0000')).digest('hex')
}
