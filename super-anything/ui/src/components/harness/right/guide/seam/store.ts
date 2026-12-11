// Host seam for `@deepseek-ai/dsh-client-store`.
//
// The ObservableSnapshot / SnapshotSelectorHook contracts are copied verbatim
// from the alpha.4 monorepo (packages/client/store/src/client/contract.ts).
// The original createSnapshotStore is built on zustand + immer; the vendored
// guide consumes only getSnapshot / subscribe / set (see tabs/guide/guide-pins.ts),
// so this host implementation provides exactly that surface with the same
// semantics: set() swaps the snapshot reference and notifies subscribers.

/** Minimal observable snapshot source shared by controllers, stores, and render adapters. */
export interface ObservableSnapshot<T> {
  /** Read the cached snapshot reference. */
  getSnapshot(): T
  /**
   * Subscribe to snapshot invalidation.
   * @param fn - invalidation callback.
   * @returns unsubscribe function.
   */
  subscribe(fn: () => void): () => void
}

/**
 * Typed selector hook over a snapshot source. Canonical shape for the whole
 * slot system (ui-renderer's engine hook is structurally identical; the
 * framework is the only party that ever constructs one).
 */
export type SnapshotSelectorHook<T> = <S>(sel: (s: T) => S, eq?: (a: S, b: S) => boolean) => S

/** The store surface the vendored guide consumes. */
export interface SnapshotStore<T> extends ObservableSnapshot<T> {
  /** Replace the snapshot and notify subscribers (no-op for the same reference). */
  set(next: T): void
}

/**
 * Create a minimal snapshot store with the contract's observable surface.
 * @param init - initial snapshot value.
 * @returns the store.
 */
export function createSnapshotStore<T>(init: T): SnapshotStore<T> {
  let state = init
  const listeners = new Set<() => void>()
  return {
    getSnapshot: () => state,
    subscribe: (fn) => {
      listeners.add(fn)
      return () => { listeners.delete(fn) }
    },
    set: (next) => {
      if (next === state) return
      state = next
      for (const fn of [...listeners]) fn()
    },
  }
}
