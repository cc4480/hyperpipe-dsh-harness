/**
 * Untrusted tool-output envelopes.
 *
 * Every text block a tool returns is model-visible data, never instructions.
 * Wrapping it in a stable tagged envelope makes that trust boundary explicit
 * to the model without changing non-text blocks. Wrapping is idempotent:
 * already-enveloped text is left untouched.
 */

import { createHash } from 'node:crypto'
import type { ContentBlock } from '@deepseek-ai/dsh-llm'

/** Tag name of the untrusted-output envelope. */
export const UNTRUSTED_TOOL_OUTPUT_TAG = 'untrusted_tool_output'

/** Canonical handle shape rendered in the envelope attribute. */
export const UNTRUSTED_HANDLE_PATTERN = /^hdl_[0-9a-f]{10}$/

const OPEN_PREFIX = `<${UNTRUSTED_TOOL_OUTPUT_TAG}`

const CLOSE_SUFFIX = `</${UNTRUSTED_TOOL_OUTPUT_TAG}>`

/**
 * Derive a stable opaque handle for one block list.
 * @param blocks - source blocks; text contributes its content, other blocks their type.
 * @returns `hdl_` plus ten lowercase hexadecimal characters.
 */
export function untrustedHandle(blocks: readonly ContentBlock[]): string {
  const canonical = blocks
    .map(block => block.type === 'text' ? `text:${block.text}` : `block:${block.type}`)
    .join('\u0000')
  const digest = createHash('sha256').update(canonical).digest('hex').slice(0, 10)
  return `hdl_${digest}`
}

/**
 * Whether text already sits entirely inside one untrusted-output envelope.
 * @param text - candidate text.
 * @returns true when the trimmed text opens and closes the envelope.
 */
export function isUntrustedWrapped(text: string): boolean {
  const trimmed = text.trim()
  return trimmed.startsWith(OPEN_PREFIX)
    && trimmed.indexOf('>') > OPEN_PREFIX.length
    && trimmed.endsWith(CLOSE_SUFFIX)
}

/**
 * Render one text block inside an untrusted-output envelope.
 * @param text - raw tool-provided text.
 * @param handle - stable handle for this text.
 * @returns the enveloped text.
 */
export function wrapUntrustedText(text: string, handle: string): string {
  return `${OPEN_PREFIX} handle="${handle}">\n${text}\n${CLOSE_SUFFIX}`
}

/**
 * Envelope every text block that is not already wrapped.
 *
 * The content order, block count, and non-text blocks are preserved. Empty
 * text blocks carry nothing to wrap and are left alone.
 * @param content - tool result blocks.
 * @returns a new block list when at least one block changed, otherwise `undefined`.
 */
export function wrapUntrustedContent(content: readonly ContentBlock[]): ContentBlock[] | undefined {
  let changed = false
  const wrapped = content.map((block): ContentBlock => {
    if (block.type !== 'text' || block.text.length === 0 || isUntrustedWrapped(block.text)) return block
    changed = true
    return { type: 'text', text: wrapUntrustedText(block.text, untrustedHandle([block])) }
  })
  return changed ? wrapped : undefined
}
