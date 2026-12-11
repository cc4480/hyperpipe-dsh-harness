/**
 * Fetch-once cache of the saved artifact records the Host serves: one read
 * while a state stands, a forced read on request, cleared on connection
 * replacement.
 */
import { createSnapshotStore } from '@deepseek-ai/dsh-client-store'
import { ARTIFACTS_LIST_ROUTE, isArtifactsListResponse, type ArtifactRecord } from '../artifacts.ts'

/** The list's standing state: still reading, unreadable, or the records. */
export type ArtifactsState = 'loading' | 'failed' | readonly ArtifactRecord[]

/** The browser half's read face of the Host artifact store. */
export class ArtifactsStore {
  /** The standing list state, published for the tab body. */
  readonly state = createSnapshotStore<ArtifactsState>('loading')
  private generation = 0
  private pending: Promise<void> | undefined

  /**
   * Read the record list once; a standing ready state is kept unless forced.
   * @param force - read again even when a ready state stands.
   * @returns after the state is published.
   */
  load(force = false): Promise<void> {
    if (this.pending !== undefined) return this.pending
    if (!force && Array.isArray(this.state.getSnapshot())) return Promise.resolve()
    const generation = this.generation
    const task = (async () => {
      try {
        const response = await fetch(ARTIFACTS_LIST_ROUTE)
        if (!response.ok) throw new Error(`artifacts list answered ${response.status}`)
        const value: unknown = await response.json()
        if (generation !== this.generation) return
        this.state.set(isArtifactsListResponse(value) ? value.records : 'failed')
      } catch (error) {
        // A transport failure publishes the failed state; the tab offers a retry.
        if (generation !== this.generation) return
        this.state.set('failed')
        void error
      } finally {
        // Only the read that still owns the standing state may clear it; a
        // reset/dispose bumped the generation and already cleared `pending`.
        if (generation === this.generation) this.pending = undefined
      }
    })()
    this.pending = task
    return task
  }

  /** Forget the standing state; a replaced connection may reach a Host that serves a different store. */
  reset(): void {
    this.generation += 1
    this.pending = undefined
    this.state.set('loading')
  }

  /** Abandon in-flight reads so none can publish after disposal. */
  dispose(): void {
    this.generation += 1
    this.pending = undefined
  }
}
