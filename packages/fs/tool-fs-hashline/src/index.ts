/**
 * Model-facing `LINE#HASH` read, search and edit tools over the Harness filesystem seam.
 * @module @deepseek-ai/dsh-tool-fs-hashline
 */

import type { Context } from '@deepseek-ai/cordis'
import z from '@deepseek-ai/schemastery'
import { registerReadTool } from './read.ts'
import { registerSearchTool } from './search.ts'
import { registerEditTool } from './edit-tool.ts'
import { registerRevertTool } from './revert-tool.ts'
import { HashlineSnapshots } from './snapshots.ts'

// The plugin entry exports the Loader four and the error type callers catch.
// Same-package tests reach internals through relative `../src/*.ts` paths.
export { HashlineError } from './hash.ts'
export type { HashlineErrorCode } from './hash.ts'
export type { HashlineEdit } from './edit.ts'
export type { AnchoredLine, ReadResult } from './read.ts'
export type { SearchMatch, SearchResult } from './search.ts'
export type { HashlineSnapshots, RevertOutcome, RollbackEntry, RollbackResult, SnapshotId } from './snapshots.ts'
export type { EditResult } from './edit-tool.ts'
export type { RevertResult } from './revert-tool.ts'

/** Cordis plugin name used by loader diagnostics. */
export const name = 'tool-fs-hashline'

/** Services the hashline tools require. */
export const inject = ['tools', 'fs', 'subprocess', 'workingDirectory']

/** Configuration for the hashline tools. */
export interface Config {
  /** Anchor hash characters, 1 to 8 (default 2, matching v0.3). */
  hashLen?: number
  /** Maximum rendered characters `pc_read_file` returns before truncating by whole lines (default 16000). */
  maxOutputChars?: number
  /** Budget for the inline syntax check after an edit, in ms (default 2000). */
  diagnosticsTimeoutMs?: number
  /** Consecutive identical no-op edits to one file that fail with `[E_NOOP_LOOP]` (default 3). */
  maxNoopEdits?: number
  /** Characters of the anchored preview returned after an edit (default 1500). */
  previewChars?: number
  /** Pre-edit bytes retained for revert in all; the oldest snapshots are evicted past it (default 16777216, about 16 MiB). */
  snapshotBudgetBytes?: number
  /** Retained edit snapshots; the oldest are evicted past it (default 128). */
  maxSnapshots?: number
}

/** Runtime configuration schema for the hashline tools. */
export const Config: z<Config> = z.object({
  hashLen: z.natural().min(1).max(8).default(2),
  maxOutputChars: z.natural().min(1).default(16_000),
  diagnosticsTimeoutMs: z.natural().min(1).default(2_000),
  maxNoopEdits: z.natural().min(1).default(3),
  previewChars: z.natural().min(1).default(1_500),
  snapshotBudgetBytes: z.natural().min(1).default(16 * 1024 * 1024),
  maxSnapshots: z.natural().min(1).default(128),
})

/** Fully defaulted configuration. */
export type ResolvedConfig = Required<Config>

function resolveConfig(config: Config): ResolvedConfig {
  const resolved: ResolvedConfig = {
    hashLen: config.hashLen ?? 2,
    maxOutputChars: config.maxOutputChars ?? 16_000,
    diagnosticsTimeoutMs: config.diagnosticsTimeoutMs ?? 2_000,
    maxNoopEdits: config.maxNoopEdits ?? 3,
    previewChars: config.previewChars ?? 1_500,
    snapshotBudgetBytes: config.snapshotBudgetBytes ?? 16 * 1024 * 1024,
    maxSnapshots: config.maxSnapshots ?? 128,
  }
  if (!Number.isInteger(resolved.hashLen) || resolved.hashLen < 1 || resolved.hashLen > 8) {
    throw new Error('tool-fs-hashline: hashLen must be an integer from 1 to 8')
  }
  for (const key of ['maxOutputChars', 'diagnosticsTimeoutMs', 'maxNoopEdits', 'previewChars', 'snapshotBudgetBytes', 'maxSnapshots'] as const) {
    if (!Number.isSafeInteger(resolved[key]) || resolved[key] <= 0) {
      throw new Error(`tool-fs-hashline: ${key} must be a positive safe integer`)
    }
  }
  return resolved
}

/**
 * Register the hashline tools over `ctx.fs`.
 * @param ctx - the plugin context.
 * @param config - the plugin configuration.
 */
export function apply(ctx: Context, config: Config): void {
  const resolved = resolveConfig(config)
  registerReadTool(ctx, resolved)
  registerSearchTool(ctx, resolved)
  const snapshots = new HashlineSnapshots(ctx, resolved.snapshotBudgetBytes, resolved.maxSnapshots)
  ctx.provide('hashlineSnapshots', snapshots)
  registerEditTool(ctx, resolved, snapshots)
  registerRevertTool(ctx, snapshots)
}
