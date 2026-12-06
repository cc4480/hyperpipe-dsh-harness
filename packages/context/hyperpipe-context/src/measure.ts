/** Text measurement shared by masking statistics and tests. */

import type { ContentBlock, Message } from '@deepseek-ai/dsh-llm'

/**
 * Count the Unicode code points the model receives in one block list.
 *
 * Only text blocks carry request characters; image and structured blocks are
 * counted by their type tag so that masking an image still shows a reduction.
 * @param content - blocks to measure.
 * @returns the summed character count.
 */
export function contentChars(content: readonly ContentBlock[]): number {
  let total = 0
  for (const block of content) {
    total += block.type === 'text' ? block.text.length : block.type.length
  }
  return total
}

/**
 * Count the characters one derived message contributes to a request.
 * @param message - derived model message.
 * @returns the summed content character count.
 */
export function messageChars(message: Message): number {
  return contentChars(message.content)
}

/**
 * Count the characters one message list contributes to a request.
 * @param messages - derived model messages.
 * @returns the summed content character count.
 */
export function messagesChars(messages: readonly Message[]): number {
  let total = 0
  for (const message of messages) total += messageChars(message)
  return total
}
