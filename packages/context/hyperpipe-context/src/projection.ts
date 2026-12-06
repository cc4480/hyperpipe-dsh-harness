/** Pure replay definition for durable epoch-boundary observation masking. */

import type { Message } from '@deepseek-ai/dsh-llm'
import { freezeMessage } from '@deepseek-ai/dsh-llm'
import type { SessionSeq } from '@deepseek-ai/dsh-session/types'
import type { SessionMessageProjection } from '@deepseek-ai/dsh-session/surface'
import { maskPlaceholder, observationHandle, type ContextMaskData } from './mask.ts'

/** Whether a durable value is a JSON object. */
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** Whether a durable occurrence index or sequence is canonical. */
function isIndex(value: unknown): value is SessionSeq {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 && !Object.is(value, -0)
}

/** Whether a handle has the canonical node-derived shape. */
function isHandle(value: unknown): value is string {
  return typeof value === 'string' && /^hdl_[0-9a-f]{10}$/.test(value)
}

/**
 * Apply one durable mask decision to a message derived before it.
 *
 * The message identity, role, and tool-call source are preserved. Re-applying
 * the same placeholder is a no-op that returns the same message reference, so
 * the mask is idempotent across decisions and replays.
 * @param message - message currently derived for the target node.
 * @param handle - stable opaque observation handle.
 * @param epoch - epoch whose boundary masked the content.
 * @returns the masked message, immutable and identity-stable.
 */
export function maskObservationMessage(message: Message, handle: string, epoch: number): Message {
  const text = maskPlaceholder(handle, epoch)
  const [only] = message.content
  if (message.content.length === 1 && only?.type === 'text' && only.text === text) return message
  return freezeMessage({ ...message, content: [{ type: 'text', text }] })
}

/** Atomic validation and reconstruction shared by live sessions and detached replay. */
export const hyperpipeMaskProjection: SessionMessageProjection<'hyperpipe/context-mask'> = {
  type: 'hyperpipe/context-mask',
  project(event, context) {
    const data: unknown = event.data
    if (!isRecord(data) || Object.keys(data).length !== 4
      || !isIndex(data['epoch']) || !isIndex(data['boundaryTurn']) || !isIndex(data['keepRecent'])
      || !Array.isArray(data['targets']) || data['targets'].length === 0) {
      throw new Error('hyperpipe/context-mask: data must contain epoch, boundaryTurn, keepRecent, and a nonempty targets array')
    }
    const epoch = data['epoch']
    const messages = new Map<SessionSeq, Message>()
    const nodes = new Set(context.nodes)
    for (const target of data['targets'] as unknown[]) {
      if (!isRecord(target) || Object.keys(target).length !== 2
        || !isIndex(target['seq']) || !isHandle(target['handle'])) {
        throw new Error('hyperpipe/context-mask: each target must contain a seq and canonical handle')
      }
      const seq = target['seq']
      const handle = target['handle']
      if (messages.has(seq)) throw new Error(`hyperpipe/context-mask: duplicate target seq ${String(seq)}`)
      if (handle !== observationHandle(seq)) {
        throw new Error(`hyperpipe/context-mask: handle ${handle} does not belong to seq ${String(seq)}`)
      }
      if (!nodes.has(seq)) throw new Error(`hyperpipe/context-mask: target seq ${String(seq)} is not a current surface node`)
      const source = context.events[seq - context.baseSeq]
      if (source?.type !== 'tool/result') {
        throw new Error(`hyperpipe/context-mask: target seq ${String(seq)} must be tool/result`)
      }
      const previous = context.messages.get(seq) ?? source.data.message
      messages.set(seq, maskObservationMessage(previous, handle, epoch))
    }
    return messages
  },
}

/** Re-exported payload type so consumers can type durable decisions. */
export type { ContextMaskData }
