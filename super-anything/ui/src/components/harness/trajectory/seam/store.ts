// Host seam for `@deepseek-ai/dsh-client-store` (trajectory's own — the guide
// seam's createSnapshotStore lacks the persist option the trajectory stores
// use). Type blocks are verbatim from packages/client/store/src/client/contract.ts.
// Implementation: the guide seam's minimal store semantics (set swaps the
// snapshot reference and notifies), extended with the persist option the
// trajectory stores pass (localStorage-backed) and an `update` that applies
// the mutator to a structured clone. The real package implementation is
// zustand+immer (packages/client/store/src) — stage 2 may swap it in behind
// this same surface if exact immer semantics are ever needed.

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

export type SnapshotSelectorHook<T> = <S>(sel: (s: T) => S, eq?: (a: S, b: S) => boolean) => S

/** Options accepted by the real createSnapshotStore (signature from packages/client/store/src/client/index.ts). */
export interface SnapshotStoreOptions {
  readonly persist?: { readonly name: string }
}

export function createSnapshotStore<T>(init: T, options?: SnapshotStoreOptions): SnapshotStore<T> {
  let state = init
  const persistName = options?.persist?.name
  if (persistName !== undefined) {
    try {
      const raw = globalThis.localStorage?.getItem(persistName)
      if (raw !== null && raw !== undefined) state = JSON.parse(raw) as T
    } catch { /* unavailable storage: keep init */ }
  }
  const listeners = new Set<() => void>()
  const notify = (): void => { for (const fn of [...listeners]) fn() }
  const store: SnapshotStore<T> = {
    getSnapshot: () => state,
    subscribe: (fn) => {
      listeners.add(fn)
      return () => { listeners.delete(fn) }
    },
    set: (next) => {
      if (next === state) return
      state = next
      if (persistName !== undefined) {
        try { globalThis.localStorage?.setItem(persistName, JSON.stringify(state)) } catch { /* ignore */ }
      }
      notify()
    },
    update: (mutator) => {
      const draft = structuredClone(state)
      mutator(draft)
      store.set(draft)
    },
  }
  return store
}

/* verbatim from packages/client/store/src/client/index.ts */
export interface SnapshotStore<T> extends ObservableSnapshot<T> {
  /**
   * Mutate the state through an immer draft.
   * @param mutator - draft mutator.
   */
  update(mutator: (draft: T) => void): void
  /**
   * Replace the state wholesale.
   * @param next - next state.
   */
  set(next: T): void
}

/* verbatim from packages/client/store/src/client/contract.ts */
/**
 * Selector hook over a source that follows the current session. The hook is
 * always present, while its selected value is absent whenever no session is
 * current. This keeps hook call sites stable across no-session/session
 * transitions without pretending that a session snapshot exists.
 */
export type MaybeSnapshotSelectorHook<T> =
  <S>(sel: (s: T) => S, eq?: (a: S, b: S) => boolean) => S | undefined
