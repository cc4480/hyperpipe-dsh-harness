/**
 * SEP-2322 multi-round-trip request support: a tool response that carries
 * `input_required` pauses the call instead of executing it, and a resume
 * replays that exact call once.
 * @module @deepseek-ai/dsh-hyperpipe-codemode/mrtr
 */

import type { JsonValue } from '@deepseek-ai/dsh-util-values'
import type { AuditStage } from './protocol.ts'
import type { PausedState } from './types.ts'

/** A pause was resumed twice; the replay is exact-once. */
export class AlreadyResumedError extends Error {
  /** Stable error code for callers and tests. */
  readonly code = 'E_ALREADY_RESUMED'

  /**
   * @param seq - the pause that was already settled.
   */
  constructor(seq: number) {
    super(`pause ${seq} was already resumed`)
    this.name = 'AlreadyResumedError'
  }
}

function isRecord(value: JsonValue | undefined): value is { readonly [key: string]: JsonValue } {
  return value !== null && value !== undefined && typeof value === 'object' && !Array.isArray(value)
}

/**
 * Whether a tool result demands input before it can run.
 * @param result - the JSON-RPC `result` member.
 * @returns true for `input_required`, `inputRequired`, or `type: 'input_required'`.
 */
export function isInputRequired(result: JsonValue | undefined): boolean {
  if (!isRecord(result)) return false
  if (result.type === 'input_required') return true
  const required = result.inputRequired ?? result.input_required
  return required !== undefined && required !== null
}

/**
 * Read the `input_required` payload out of a tool result.
 * @param result - the JSON-RPC `result` member.
 * @returns the payload, or undefined when the result is not a pause.
 */
export function inputRequiredOf(result: JsonValue | undefined): JsonValue | undefined {
  if (!isRecord(result)) return undefined
  const required = result.inputRequired ?? result.input_required
  if (required !== undefined) return required
  return result.type === 'input_required' ? result : undefined
}

/**
 * Tracks paused calls so a host can resume each of them exactly once.
 */
export class MrtrCoordinator {
  private readonly open = new Map<number, PausedState>()
  private readonly settled = new Set<number>()
  private readonly now: () => number
  private nextSeq = 0

  /**
   * @param now - clock injection for tests.
   */
  constructor(now: () => number = Date.now) {
    this.now = now
  }

  /**
   * Record one paused call.
   * @param tool - the tool whose call paused.
   * @param args - the exact arguments to replay.
   * @param inputRequired - the server's `input_required` payload.
   * @param auditStage - the stage the paused call carried.
   * @returns the pause state handed back to the host.
   */
  pause(tool: string, args: Record<string, JsonValue>, inputRequired: JsonValue, auditStage: AuditStage): PausedState {
    const seq = this.nextSeq
    this.nextSeq += 1
    const state: PausedState = {
      status: 'paused',
      seq,
      tool,
      arguments: args,
      inputRequired,
      auditStage,
      resumeId: `mrtr_${seq}_${this.now().toString(36)}`,
      pausedAt: this.now(),
    }
    this.open.set(seq, state)
    return state
  }

  /**
   * Pauses still waiting for a host decision, oldest first.
   * @returns open pauses in schedule order.
   */
  pending(): readonly PausedState[] {
    return [...this.open.values()]
  }

  /**
   * Look one pause up.
   * @param seq - the pause sequence number.
   * @returns the pause, or undefined when it is unknown or settled.
   */
  get(seq: number): PausedState | undefined {
    return this.open.get(seq)
  }

  /**
   * Claim a pause for resume. Exact-once: the second claim throws.
   * @param seq - the pause sequence number.
   * @returns the claimed pause.
   * @throws AlreadyResumedError when the pause is unknown or was settled already.
   */
  claim(seq: number): PausedState {
    const state = this.open.get(seq)
    if (state === undefined) throw new AlreadyResumedError(seq)
    this.open.delete(seq)
    this.settled.add(seq)
    return state
  }

  /**
   * Whether a pause was already resumed.
   * @param seq - the pause sequence number.
   * @returns true when settled.
   */
  isSettled(seq: number): boolean {
    return this.settled.has(seq)
  }
}
