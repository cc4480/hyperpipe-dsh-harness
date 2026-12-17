/**
 * The hard return cap: any payload above {@link RETURN_CAP} characters moves
 * host-side and the model receives an opaque `hdl_<10 hex>` handle that
 * resolves back to the full payload.
 * @module @deepseek-ai/dsh-hyperpipe-codemode/handles
 */

import { randomBytes } from 'node:crypto'

/** Hard character cap on any tool result the model receives. */
export const RETURN_CAP = 40_000

/** Prefix of every opaque result handle. */
export const HANDLE_PREFIX = 'hdl_'

/** Shape of a well-formed handle. */
export const HANDLE_PATTERN = /^hdl_[0-9a-f]{10}$/

/** A handle that no stored payload matches. */
export class UnknownHandleError extends Error {
  /** Stable error code for callers and tests. */
  readonly code = 'E_UNKNOWN_HANDLE'

  /**
   * @param handle - the handle that could not be resolved.
   */
  constructor(handle: string) {
    super(`unknown result handle ${JSON.stringify(handle)}; it may have been evicted`)
    this.name = 'UnknownHandleError'
  }
}

/** One host-side payload behind a handle. */
export interface HandleEntry {
  readonly handle: string
  readonly text: string
  readonly length: number
  readonly createdAt: number
}

/** Options for {@link HandleStore}. */
export interface HandleStoreOptions {
  /** Payloads kept before the oldest is evicted (default 64). */
  readonly capacity?: number
  /** Clock injection for tests. */
  readonly now?: () => number
}

/**
 * Host-side storage for capped payloads. The store owns the payloads: nothing
 * else may hold them, and eviction is FIFO by insertion order.
 */
export class HandleStore {
  private readonly entries = new Map<string, HandleEntry>()
  private readonly capacity: number
  private readonly now: () => number

  /**
   * @param options - capacity and clock.
   */
  constructor(options: HandleStoreOptions = {}) {
    const capacity = options.capacity ?? 64
    if (!Number.isInteger(capacity) || capacity < 1) {
      throw new RangeError(`HandleStore capacity must be a positive integer, got ${String(capacity)}`)
    }
    this.capacity = capacity
    this.now = options.now ?? Date.now
  }

  /** Payloads currently retained. */
  get size(): number {
    return this.entries.size
  }

  /**
   * Handles currently retained, oldest first.
   * @returns retained handles in insertion order.
   */
  keys(): readonly string[] {
    return [...this.entries.keys()]
  }

  /**
   * Store one payload and mint its handle.
   * @param text - the full payload.
   * @returns the opaque handle.
   */
  put(text: string): string {
    let handle = this.mint()
    while (this.entries.has(handle)) handle = this.mint()
    this.entries.set(handle, { handle, text, length: text.length, createdAt: this.now() })
    while (this.entries.size > this.capacity) {
      const oldest = this.entries.keys().next()
      if (oldest.done === true) break
      this.entries.delete(oldest.value)
    }
    return handle
  }

  /**
   * Whether a payload is still retained.
   * @param handle - the candidate handle.
   * @returns true when resolution would succeed.
   */
  has(handle: string): boolean {
    return this.entries.has(handle)
  }

  /**
   * Look one payload up without throwing.
   * @param handle - the candidate handle.
   * @returns the entry, or undefined when evicted or unknown.
   */
  entry(handle: string): HandleEntry | undefined {
    return this.entries.get(handle)
  }

  /**
   * Resolve one handle back to its full payload.
   * @param handle - the handle to resolve.
   * @returns the exact payload that was stored.
   * @throws UnknownHandleError when the handle was never minted or was evicted.
   */
  resolve(handle: string): string {
    const entry = this.entries.get(handle)
    if (entry === undefined) throw new UnknownHandleError(handle)
    return entry.text
  }

  /** Drop every retained payload. */
  clear(): void {
    this.entries.clear()
  }

  private mint(): string {
    return `${HANDLE_PREFIX}${randomBytes(5).toString('hex')}`
  }
}

/**
 * Whether a value looks like a result handle.
 * @param value - the candidate.
 * @returns true for `hdl_` plus ten lowercase hex characters.
 */
export function isHandle(value: string): boolean {
  return HANDLE_PATTERN.test(value)
}

/** Outcome of applying the return cap. */
export interface CappedResult {
  /** Text safe to hand to the model; never longer than the cap. */
  readonly text: string
  /** True when the payload moved behind a handle. */
  readonly capped: boolean
  /** Handle that resolves the full payload, present only when capped. */
  readonly handle?: string
  /** Length of the payload before capping. */
  readonly fullLength: number
}

/**
 * Apply the hard return cap.
 * @param text - the full tool result.
 * @param store - host-side storage that receives an overflowing payload.
 * @param limit - maximum emitted characters (default {@link RETURN_CAP}).
 * @returns the emitted text, whether it was capped, and its handle.
 */
export function applyReturnCap(text: string, store: HandleStore, limit: number = RETURN_CAP): CappedResult {
  if (!Number.isInteger(limit) || limit < 1) {
    throw new RangeError(`return cap must be a positive integer, got ${String(limit)}`)
  }
  if (text.length <= limit) return { text, capped: false, fullLength: text.length }
  const handle = store.put(text)
  const footer = `\n[result capped at ${limit} chars: ${text.length} chars total; resolve with ${handle}]`
  const budget = limit - footer.length
  if (budget <= 0) {
    return { text: footer.trimStart().slice(0, limit), capped: true, handle, fullLength: text.length }
  }
  let preview = text.slice(0, budget)
  const tail = preview.charCodeAt(preview.length - 1)
  if (tail >= 0xd800 && tail <= 0xdbff) preview = preview.slice(0, -1)
  return { text: `${preview}${footer}`, capped: true, handle, fullLength: text.length }
}
