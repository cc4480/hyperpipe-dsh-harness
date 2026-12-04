/**
 * Pre-edit snapshots that restore a file to its exact text before an edit.
 * In memory for now; durable replay comes with the replay plugin.
 * @module @deepseek-ai/dsh-tool-fs-hashline/snapshots
 */

import type { Context } from '@deepseek-ai/cordis'
import type { Branded } from '@deepseek-ai/dsh-brand'
import { brandString } from '@deepseek-ai/dsh-brand'
import { FsError } from '@deepseek-ai/dsh-fs'
import type { FsTarget, FsVersion } from '@deepseek-ai/dsh-fs'
import type { SandboxExecutionPolicy } from '@deepseek-ai/dsh-sandbox'
import { HashlineError } from './hash.ts'

/** Opaque id of one recorded pre-edit snapshot. */
export type SnapshotId = Branded<'HashlineSnapshotId'>

declare module '@deepseek-ai/cordis' {
  interface Context {
    hashlineSnapshots: HashlineSnapshots
  }
}

/** Pre-edit characters kept by default, about 32 MB of UTF-16, before the oldest snapshots are evicted. */
export const DEFAULT_SNAPSHOT_BUDGET_CHARS = 16_000_000

interface Snapshot {
  target: FsTarget
  before: string
  afterVersion: FsVersion
  sandboxPolicy: SandboxExecutionPolicy | undefined
}

/** Records the text a `pc_edit_hashline` call replaced and restores it on request. */
export class HashlineSnapshots {
  private readonly snapshots = new Map<SnapshotId, Snapshot>()
  private next = 0
  private heldChars = 0

  /**
   * @param ctx - the plugin context.
   * @param budgetChars - pre-edit characters kept in all; the oldest snapshots are evicted past it.
   */
  constructor(private readonly ctx: Context, private readonly budgetChars = DEFAULT_SNAPSHOT_BUDGET_CHARS) {}

  /**
   * Record the text an edit replaced.
   * @param target - the edited file.
   * @param before - the file text before the edit.
   * @param afterVersion - the version the edit produced; revert succeeds only while the file is still at it.
   * @param sandboxPolicy - the policy the edit ran under, reused for the revert.
   * @returns the snapshot id, or `null` when the text alone exceeds the budget and is not kept.
   */
  record(target: FsTarget, before: string, afterVersion: FsVersion, sandboxPolicy?: SandboxExecutionPolicy): SnapshotId | null {
    if (before.length > this.budgetChars) return null
    const id = brandString<SnapshotId>(`snap_${++this.next}`)
    this.snapshots.set(id, { target, before, afterVersion, sandboxPolicy })
    this.heldChars += before.length
    // Map iteration follows insertion order, so the first entries are the oldest.
    for (const [oldId, old] of this.snapshots) {
      if (this.heldChars <= this.budgetChars) break
      this.snapshots.delete(oldId)
      this.heldChars -= old.before.length
    }
    return id
  }

  /**
   * Restore the exact pre-edit text.
   * @param id - a snapshot id from {@link record}.
   * @param signal - aborts before the write publishes.
   * @throws HashlineError `HASHLINE_INVALID_PATCH` for an unknown id, `HASHLINE_FILE_CHANGED` when the file changed after the edit.
   */
  async revert(id: SnapshotId, signal: AbortSignal): Promise<void> {
    const snapshot = this.snapshots.get(id)
    if (snapshot === undefined) {
      throw new HashlineError(`[E_INVALID_PATCH] Unknown snapshot '${id}'.`, 'HASHLINE_INVALID_PATCH')
    }
    try {
      await this.ctx.fs.writeText(
        snapshot.target,
        snapshot.before,
        { kind: 'replaceIfVersion', version: snapshot.afterVersion },
        signal,
        snapshot.sandboxPolicy,
      )
    } catch (error: unknown) {
      if (error instanceof FsError && error.code === 'FS_STALE_VERSION') {
        throw new HashlineError('[E_FILE_CHANGED] The file changed after the edit; refusing to revert over it.', 'HASHLINE_FILE_CHANGED', { cause: error })
      }
      throw error
    }
    this.snapshots.delete(id)
  }
}
