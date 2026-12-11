// Vendored verbatim from @deepseek-ai/dsh-llm/assistant-stream
// (packages/llm/llm/src/assistant-stream.ts): the one runtime function the trajectory clone
// imports from the llm package. Its StreamChunk type comes from the llm
// contract (../contract/llm.d.ts).
import type { StreamChunk } from '../contract/llm.d.ts'

export type { StreamChunk, ContentBlock } from '../contract/llm.d.ts'
import type { ToolCallId } from '../contract/llm.d.ts'

export function assistantStreamFirstTokenTime(stream: readonly AssistantStreamRecord[]): number | undefined {
  for (const record of stream) {
    const time = record.type === 'chunk'
      ? (isTokenDelta(record.chunk) ? record.time : undefined)
      : runFirstTokenTime(record)
    if (time !== undefined) return time
  }
  return undefined
}

/** Lossless compact records embedded in durable Assistant attempt events. */
export type AssistantStreamRecord =
  | {
    readonly type: 'text-chunks'
    readonly time0: number
    readonly index: number
    readonly dt: readonly number[]
    readonly texts: readonly string[]
  }
  | {
    readonly type: 'reasoning-chunks'
    readonly time0: number
    readonly index: number
    readonly dt: readonly number[]
    readonly texts: readonly string[]
  }
  | {
    readonly type: 'tool-call-chunks'
    readonly time0: number
    readonly index: number
    readonly dt: readonly number[]
    readonly id: ToolCallId
    readonly name?: string
    readonly args: readonly string[]
  }
  | { readonly type: 'chunk'; readonly time: number; readonly chunk: StreamChunk }

/**
 * Whether one chunk carries the model's first output token for latency measurement.
 * @param chunk - any stream chunk.
 * @returns true for a non-empty text, reasoning, or Tool-call arguments fragment and for
 *   every name-bearing Tool-call delta; false for block, usage, and finish chunks.
 */
export function isTokenDelta(chunk: StreamChunk): boolean {
  switch (chunk.type) {
    case 'text-delta':
    case 'reasoning-delta':
      return chunk.text !== ''
    case 'tool-call-delta':
      return chunk.argumentsDelta !== '' || chunk.name !== undefined
    default:
      return false
  }
}

/**
 * Time of the first member of one packed run that {@link isTokenDelta} accepts: a
 * name-bearing Tool-call run starts at its first member, otherwise the first non-empty fragment.
 * Stops scanning at that member.
 * @param run - one packed delta run.
 * @returns the member's reconstructed time, or undefined when no member qualifies.
 */
export function runFirstTokenTime(run: AssistantStreamRun): number | undefined {
  if (run.type === 'tool-call-chunks' && run.name !== undefined) return run.time0
  return firstRunMemberTime(run, fragment => fragment !== '')
}

/** One packed delta run: every compact record except a raw `chunk`. */
export type AssistantStreamRun = Exclude<AssistantStreamRecord, { type: 'chunk' }>

function firstRunMemberTime(run: AssistantStreamRun, predicate: (fragment: string) => boolean): number | undefined {
  const fragments = run.type === 'tool-call-chunks' ? run.args : run.texts
  let time = run.time0
  for (let index = 0; index < fragments.length; index += 1) {
    if (index > 0) time += run.dt[index - 1] as number
    if (predicate(fragments[index] as string)) return time
  }
  return undefined
}
