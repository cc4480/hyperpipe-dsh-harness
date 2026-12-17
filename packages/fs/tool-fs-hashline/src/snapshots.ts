/**
 * Pre-edit byte snapshots and the compensating `revert` / `rollbackMany`
 * primitives that restore a file to its exact bytes before an edit.
 *
 * An edit captures its snapshot BEFORE the guarded write and seals it with the
 * version the write produced; a failed write discards the capture, so a failed
 * edit never leaves a snapshot that could "restore" bytes it did not replace.
 * A snapshot restores only while the file is still at the version the snapshot
 * expects, and the restore publishes through `ctx.fs.writeBytes`, which the
 * filesystem seam makes atomic (staged temp file, then rename) exactly like
 * `writeText`. Reverting twice is a no-op: the first restore records the
 * version it produced, so the compensating action is idempotent.
 *
 * Snapshots live in memory. Both the retained byte total and the retained count
 * are bounded, and the oldest snapshot is evicted first, so a long edit session
 * cannot grow the store without limit.
 * @module @deepseek-ai/dsh-tool-fs-hashline/snapshots
 */

import type { Context } from '@deepseek-ai/cordis'
import type { Branded } from '@deepseek-ai/dsh-brand'
import { brandString } from '@deepseek-ai/dsh-brand'
import { FsError } from '@deepseek-ai/dsh-fs'
import type { FsTarget, FsVersion } from '@deepseek-ai/dsh-fs'
import type { SandboxExecutionPolicy } from '@deepseek-ai/dsh-sandbox'
import { HashlineError } from './hash.ts'

/** Opaque id of one recorded pre-edit snapshot, used as the edit's revert id. */
export type SnapshotId = Branded<'HashlineSnapshotId'>

declare module '@deepseek-ai/cordis' {
  interface Context {
    hashlineSnapshots: HashlineSnapshots
  }
}

/** Pre-edit bytes kept by default, about 16 MiB, before the oldest snapshots are evicted. */
export const DEFAULT_SNAPSHOT_BUDGET_BYTES = 16 * 1024 * 1024

/** Snapshot count kept by default before the oldest snapshots are evicted. */
export const DEFAULT_MAX_SNAPSHOTS = 128

const TEXT_ENCODER = new TextEncoder()

interface Snapshot {
  target: FsTarget
  /** The exact pre-edit bytes, restored verbatim. */
  before: Uint8Array
  /** The version the file must still be at to revert: the edit's output version, then the version a restore produced. */
  expectedVersion: FsVersion | null
  /** Whether a restore already wrote the pre-edit bytes; the next revert observes instead of rewriting. */
  reverted: boolean
  sandboxPolicy: SandboxExecutionPolicy | undefined
}

/** The outcome of one {@link HashlineSnapshots.revert} call. */
export interface RevertOutcome {
  /** Whether the call wrote the pre-edit bytes; `false` when they were already in place. */
  restored: boolean
  /** The file the snapshot belongs to. */
  target: FsTarget
  /** The file version after the call. */
  version: FsVersion
}

/** One entry of a {@link HashlineSnapshots.rollbackMany} run, in the order it was applied. */
export interface RollbackEntry extends RevertOutcome {
  /** The snapshot this entry reverted. */
  id: SnapshotId
}

/** The outcome of one {@link HashlineSnapshots.rollbackMany} call. */
export interface RollbackResult {
  /** One entry per input id, newest edit first, in the order the restores were applied. */
  entries: RollbackEntry[]
}

function fileChanged(cause?: unknown): HashlineError {
  return new HashlineError(
    '[E_FILE_CHANGED] The file changed after the edit; refusing to revert over it.',
    'HASHLINE_FILE_CHANGED',
    cause === undefined ? undefined : { cause },
  )
}

/**
 * Records the bytes a `pc_edit_hashline` call replaced and restores them on
 * request. Ids are the edit result's `revertId`; a second revert of the same id
 * is a no-op, and {@link rollbackMany} undoes a sequence newest-first.
 */
export class HashlineSnapshots {
  private readonly snapshots = new Map<SnapshotId, Snapshot>()
  private next = 0
  private heldBytes = 0

  /**
   * @param ctx - the plugin context.
   * @param budgetBytes - pre-edit bytes kept in all; the oldest snapshots are evicted past it.
   * @param maxSnapshots - snapshots kept in all; the oldest are evicted past it.
   */
  constructor(
    private readonly ctx: Context,
    private readonly budgetBytes = DEFAULT_SNAPSHOT_BUDGET_BYTES,
    private readonly maxSnapshots = DEFAULT_MAX_SNAPSHOTS,
  ) {}

  /** Snapshots currently retained. */
  get size(): number {
    return this.snapshots.size
  }

  /**
   * Whether one snapshot id is still retained.
   * @param id - the snapshot id to look up.
   * @returns true when the snapshot id remains in the retained set.
   */
  has(id: SnapshotId): boolean {
    return this.snapshots.has(id)
  }

  /**
   * Capture the bytes an edit is about to replace, BEFORE the write. Seal the
   * returned id with the write outcome ({@link seal}); discard it when the
   * write fails ({@link discard}).
   * @param target - the edited file.
   * @param before - the file text before the edit.
   * @param sandboxPolicy - the policy the edit runs under, reused for the revert.
   * @returns the snapshot id, or `null` when the bytes alone exceed the budget and are not kept.
   */
  capture(target: FsTarget, before: string, sandboxPolicy?: SandboxExecutionPolicy): SnapshotId | null {
    const beforeBytes = TEXT_ENCODER.encode(before)
    if (beforeBytes.byteLength > this.budgetBytes) return null
    return this.insert(target, beforeBytes, null, sandboxPolicy)
  }

  /**
   * Record the text an edit replaced in one shot (the compatibility form of
   * {@link capture} + {@link seal}).
   * @param target - the edited file.
   * @param before - the file text before the edit.
   * @param afterVersion - the version the edit produced; revert succeeds while the file is still at it.
   * @param sandboxPolicy - the policy the edit ran under, reused for the revert.
   * @returns the snapshot id, or `null` when the text alone exceeds the budget and is not kept.
   */
  record(target: FsTarget, before: string, afterVersion: FsVersion, sandboxPolicy?: SandboxExecutionPolicy): SnapshotId | null {
    const beforeBytes = TEXT_ENCODER.encode(before)
    if (beforeBytes.byteLength > this.budgetBytes) return null
    return this.insert(target, beforeBytes, afterVersion, sandboxPolicy)
  }

  /**
   * Attach the version a guarded write produced to a captured snapshot.
   * @param id - the id {@link capture} returned, or `null` when nothing was captured.
   * @param afterVersion - the version the edit produced.
   */
  seal(id: SnapshotId | null, afterVersion: FsVersion): void {
    if (id === null) return
    const snapshot = this.snapshots.get(id)
    if (snapshot !== undefined) snapshot.expectedVersion = afterVersion
  }

  /**
   * Forget a captured snapshot whose write failed.
   * @param id - the id {@link capture} returned, or `null` when nothing was captured.
   */
  discard(id: SnapshotId | null): void {
    if (id === null) return
    this.remove(id)
  }

  /**
   * Restore the exact pre-edit bytes atomically. Reverting an id whose bytes are
   * already in place is a no-op, so the same revert may be retried.
   * @param id - a snapshot id from {@link capture} or {@link record}.
   * @param signal - aborts before the write publishes.
   * @param expectedVersion - the version a chained {@link rollbackMany} expects, overriding the snapshot's own.
   * @returns whether this call restored the bytes, the file and its version.
   * @throws HashlineError `HASHLINE_INVALID_PATCH` for an unknown id, `HASHLINE_FILE_CHANGED` when the file changed since the edit.
   */
  async revert(id: SnapshotId, signal: AbortSignal, expectedVersion?: FsVersion): Promise<RevertOutcome> {
    const snapshot = this.snapshots.get(id)
    if (snapshot === undefined) {
      throw new HashlineError(`[E_INVALID_PATCH] Unknown snapshot '${id}'.`, 'HASHLINE_INVALID_PATCH')
    }
    const expected = expectedVersion ?? snapshot.expectedVersion
    if (expected === null) {
      throw new HashlineError(`[E_INVALID_PATCH] Snapshot '${id}' was captured but never sealed.`, 'HASHLINE_INVALID_PATCH')
    }
    const info = await this.ctx.fs.stat(snapshot.target, signal)
    if (info === undefined || info.version !== expected) throw fileChanged()
    // A retried revert observes the version its own restore produced instead of rewriting.
    if (snapshot.reverted) {
      return { restored: false, target: snapshot.target, version: info.version }
    }
    try {
      const outcome = await this.ctx.fs.writeBytes(
        snapshot.target,
        snapshot.before,
        { kind: 'replaceIfVersion', version: info.version },
        signal,
        snapshot.sandboxPolicy,
      )
      snapshot.expectedVersion = outcome.version
      snapshot.reverted = true
      return { restored: true, target: snapshot.target, version: outcome.version }
    } catch (error: unknown) {
      if (error instanceof FsError && error.code === 'FS_STALE_VERSION') throw fileChanged(error)
      throw error
    }
  }

  /**
   * Undo a sequence of edits to its original state by reverting newest-first.
   * Every id is checked before anything is written, so a typo cannot leave a
   * half-applied rollback. Ids must be in the order the edits were applied.
   * @param ids - the edits' revert ids, in edit order.
   * @param signal - aborts before the next write publishes.
   * @returns one entry per id, in the order the restores were applied.
   * @throws HashlineError `HASHLINE_INVALID_PATCH` for an unknown id,
   * `HASHLINE_FILE_CHANGED` when a file is no longer at the expected version.
   */
  async rollbackMany(ids: readonly SnapshotId[], signal: AbortSignal): Promise<RollbackResult> {
    for (const id of ids) {
      if (!this.snapshots.has(id)) {
        throw new HashlineError(`[E_INVALID_PATCH] Unknown snapshot '${id}' in rollback.`, 'HASHLINE_INVALID_PATCH')
      }
    }
    const entries: RollbackEntry[] = []
    // Reverse order: the newest edit is undone first, restoring the state the previous edit produced.
    let expected: FsVersion | undefined
    for (const id of [...ids].reverse()) {
      const outcome = await this.revert(id, signal, expected)
      entries.push({ id, ...outcome })
      expected = outcome.version
    }
    return { entries }
  }

  private insert(
    target: FsTarget,
    before: Uint8Array,
    afterVersion: FsVersion | null,
    sandboxPolicy: SandboxExecutionPolicy | undefined,
  ): SnapshotId | null {
    const id = brandString<SnapshotId>(`snap_${++this.next}`)
    this.snapshots.set(id, { target, before, expectedVersion: afterVersion, reverted: false, sandboxPolicy })
    this.heldBytes += before.byteLength
    this.evict()
    return this.snapshots.has(id) ? id : null
  }

  private remove(id: SnapshotId): void {
    const snapshot = this.snapshots.get(id)
    if (snapshot === undefined) return
    this.snapshots.delete(id)
    this.heldBytes -= snapshot.before.byteLength
  }

  private evict(): void {
    // Map iteration follows insertion order, so the first entries are the oldest.
    while (this.snapshots.size > 0 && (this.snapshots.size > this.maxSnapshots || this.heldBytes > this.budgetBytes)) {
      const oldest = this.snapshots.keys().next().value
      if (oldest === undefined) return
      this.remove(oldest)
    }
  }
}
