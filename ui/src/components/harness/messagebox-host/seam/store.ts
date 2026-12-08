// Host seam for `@deepseek-ai/dsh-client-store` (messagebox seat trees).
// The app's implementation of the store contract is the trajectory seam
// store; this module re-exports it unchanged and adds `defineStore`, which
// the cloned team-board store imports. defineStore's implementation is
// vendored from packages/client/store/src/client/index.ts, adapted only in
// where createSnapshotStore comes from (the seam store, not the package's
// own zustand-backed module). Its contract types follow
// packages/client/store/src/client/contract.ts.
export * from "../../trajectory/seam/store.ts";
import {
  createSnapshotStore,
  type SnapshotStore,
} from "../../trajectory/seam/store.ts";

/** One action of a defined store: a pure draft mutator with parameters. */
export type StoreAction<T> = (draft: T, ...params: never[]) => void;

/** The actions table of a defined store. */
export type ActionsDecl<T> = Record<string, StoreAction<T>>;

/** Actions as the instance exposes them: draft-less, parameters kept. */
export type BakedActions<T, A> = {
  [K in keyof A]: A[K] extends (draft: T, ...params: infer P) => void
    ? (...params: P) => void
    : never;
};

/** Declaration of a defined store: fresh init, optional persist key, actions. */
export interface StoreSpec<T> {
  init: () => T;
  persist?: string;
}

/** One created instance of a defined store. */
export interface EngineStoreInstance<T, A extends ActionsDecl<T>> {
  actions: BakedActions<T, A>;
  getSnapshot(): T;
  subscribe(fn: () => void): () => void;
  store: SnapshotStore<T>;
  clearPersisted(): void;
}

/** The store contract's handle name (packages/client/store contract.ts):
 *  this seam's EngineStoreHandle is that handle. */
export type StoreHandle<T, A extends ActionsDecl<T>> = EngineStoreHandle<T, A>;

/** The registration currency of the store seat: a spec plus a factory. */
export interface EngineStoreHandle<T, A extends ActionsDecl<T>> {
  spec: StoreSpec<T> & { actions: A };
  create(scopeKey?: string): EngineStoreInstance<T, A>;
}

/**
 * Declare a store: initial state, optional persistence, and the full write
 * set as pure draft mutators. Vendored from
 * packages/client/store/src/client/index.ts (defineStore).
 */
export function defineStore<T, A extends ActionsDecl<T>>(
  decl: StoreSpec<T> & { actions: A & ActionsDecl<T> },
): EngineStoreHandle<T, A> {
  return {
    spec: decl,
    create(scopeKey?: string): EngineStoreInstance<T, A> {
      const persistKey =
        decl.persist === undefined
          ? undefined
          : scopeKey === undefined
            ? decl.persist
            : `${decl.persist}.${scopeKey}`;
      const store = createSnapshotStore<T>(
        decl.init(),
        persistKey !== undefined ? { persist: { name: persistKey } } : undefined,
      );
      const actions = {} as Record<string, (...params: unknown[]) => void>;
      for (const key of Object.keys(decl.actions)) {
        const mutate = decl.actions[key] as (
          draft: T,
          ...params: unknown[]
        ) => void;
        actions[key] = (...params: unknown[]) => {
          store.update((draft) => {
            mutate(draft, ...params);
          });
        };
      }
      return {
        actions: actions as BakedActions<T, A>,
        getSnapshot: () => store.getSnapshot(),
        subscribe: (fn) => store.subscribe(fn),
        store,
        clearPersisted: () => {
          if (persistKey === undefined || typeof localStorage === "undefined")
            return;
          try {
            localStorage.removeItem(persistKey);
          } catch {
            /* storage unavailable: cleanup is best-effort */
          }
        },
      };
    },
  };
}
