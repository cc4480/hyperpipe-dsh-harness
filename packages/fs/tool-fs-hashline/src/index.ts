/**
 * Model-facing `LINE#HASH` read, search and edit tools over the Harness filesystem seam.
 * @module @deepseek-ai/dsh-tool-fs-hashline
 */

import type { Context } from '@deepseek-ai/cordis'
import z from '@deepseek-ai/schemastery'
import { registerReadTool } from './read.ts'
import { registerSearchTool } from './search.ts'
import { registerEditTool } from './edit-tool.ts'
import { HashlineSnapshots } from './snapshots.ts'

export { HASH_ALPHABET, HashlineError, formatHashline, joinLines, lineHash, parseAnchor, splitLines } from './hash.ts'
export type { FormatHashlineOptions, HashlineErrorCode, SplitLines } from './hash.ts'
export { planHashlineEdits } from './edit.ts'
export type { HashlineEdit, HashlinePlan } from './edit.ts'
export { resolveToolPath, statRegularFile } from './paths.ts'
export { registerReadTool } from './read.ts'
export type { AnchoredLine, ReadResult, ReadToolConfig } from './read.ts'
export { registerSearchTool } from './search.ts'
export type { SearchMatch, SearchResult } from './search.ts'
export { quickDiagnostics } from './diagnostics.ts'
export type { DiagnosticsOptions } from './diagnostics.ts'
export { HashlineSnapshots } from './snapshots.ts'
export type { SnapshotId } from './snapshots.ts'
export { registerEditTool } from './edit-tool.ts'
export type { EditResult, EditToolConfig } from './edit-tool.ts'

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
}

/** Runtime configuration schema for the hashline tools. */
export const Config: z<Config> = z.object({
  hashLen: z.natural().min(1).max(8).default(2),
  maxOutputChars: z.natural().min(1).default(16_000),
  diagnosticsTimeoutMs: z.natural().min(1).default(2_000),
  maxNoopEdits: z.natural().min(1).default(3),
  previewChars: z.natural().min(1).default(1_500),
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
  }
  if (!Number.isInteger(resolved.hashLen) || resolved.hashLen < 1 || resolved.hashLen > 8) {
    throw new Error('tool-fs-hashline: hashLen must be an integer from 1 to 8')
  }
  for (const key of ['maxOutputChars', 'diagnosticsTimeoutMs', 'maxNoopEdits', 'previewChars'] as const) {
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
  const snapshots = new HashlineSnapshots(ctx)
  ctx.provide('hashlineSnapshots', snapshots)
  registerEditTool(ctx, resolved, snapshots)
}
