/**
 * The model-facing `pc_edit_hashline` tool: anchored edits with a version-guarded
 * write, inline syntax diagnostics, a no-op loop guard and a rollback snapshot.
 * @module @deepseek-ai/dsh-tool-fs-hashline/edit-tool
 */

import type { Context } from '@deepseek-ai/cordis'
import { FsError } from '@deepseek-ai/dsh-fs'
import { sandboxDenialMarker } from '@deepseek-ai/dsh-sandbox'
import type { SandboxExecutionPolicy } from '@deepseek-ai/dsh-sandbox'
import type { SandboxPolicyService } from '@deepseek-ai/dsh-sandbox-policy'
import { ToolArgsError, defineTool } from '@deepseek-ai/dsh-tools'
import type { ToolExecution } from '@deepseek-ai/dsh-tools'
import { quickDiagnostics } from './diagnostics.ts'
import { planHashlineEdits } from './edit.ts'
import { HashlineError, formatHashline, splitLines } from './hash.ts'
import { resolveToolPath, statRegularFile } from './paths.ts'
import type { HashlineSnapshots } from './snapshots.ts'

/** Settings the edit tool needs from the plugin config. */
export interface EditToolConfig {
  hashLen: number
  diagnosticsTimeoutMs: number
  maxNoopEdits: number
  previewChars: number
}

/** Canonical `pc_edit_hashline` value. */
export interface EditResult {
  path: string
  changed: boolean
  diagnostics: string[]
  /** The snapshot the edit replaced, usable with `pc_revert_hashline`; `null` for a no-op or an over-budget snapshot. */
  revertId: string | null
  snapshotId: string | null
  preview: string
}

function mutationPolicy(ctx: Context): (exec: ToolExecution) => SandboxExecutionPolicy | undefined {
  const policy: SandboxPolicyService | undefined = ctx.fs.sandboxMode === undefined ? undefined : ctx.get('sandboxPolicy')
  if (ctx.fs.sandboxMode !== undefined && policy === undefined) {
    throw new Error('tool-fs-hashline: the mounted filesystem confines but ctx.sandboxPolicy is missing')
  }
  return exec => policy?.resolve(exec.agent === undefined ? {} : { session: exec.agent.session })
}

function mapWriteError(error: unknown, policy: SandboxExecutionPolicy | undefined): unknown {
  if (!(error instanceof FsError)) return error
  if (error.code === 'FS_STALE_VERSION') {
    return new HashlineError('[E_FILE_CHANGED] Concurrent external modification detected before write.', 'HASHLINE_FILE_CHANGED', { cause: error })
  }
  if (error.code === 'FS_SANDBOX_DENIED' && policy !== undefined) {
    return new FsError(sandboxDenialMarker(policy.mode), 'FS_SANDBOX_DENIED', { cause: error })
  }
  return error
}

/**
 * Give a read-before-edit refusal a remedy the model can act on: anchors from a search do not count as a read.
 * @param error - what the `fs/edit-intent` waterfall threw.
 * @param displayPath - the path as the model wrote it.
 * @returns the error to throw.
 */
function mapIntentError(error: unknown, displayPath: string): unknown {
  if (!(error instanceof FsError) || error.code !== 'FS_NOT_OBSERVED') return error
  return new FsError(
    `${error.message}. Call pc_read_file on "${displayPath}", then retry with its anchors; search results do not count as a read.`,
    'FS_NOT_OBSERVED',
    { cause: error },
  )
}

/**
 * Register `pc_edit_hashline`.
 * @param ctx - the plugin context.
 * @param config - hash length, diagnostics budget, no-op limit and preview size.
 * @param snapshots - where pre-edit snapshots are recorded.
 */
export function registerEditTool(ctx: Context, config: EditToolConfig, snapshots: HashlineSnapshots): void {
  const resolvePolicy = mutationPolicy(ctx)
  const noopCounts = new Map<string, number>()
  ctx.tools.register(defineTool({
    name: 'pc_edit_hashline',
    description: 'Edit a file by LINE#HASH anchors from pc_read_file or pc_search_files. Each edit is {op: replace|insert_after|delete, pos, end_pos?, lines?}; `lines` are literal code without anchors. Stale anchors are rejected; re-read and retry.',
    parameters: {
      path: { type: 'string', required: true, description: 'Absolute path, or a path relative to the working directory.' },
      edits: {
        type: 'array',
        required: true,
        items: {
          type: 'object',
          additionalProperties: false,
          properties: {
            op: { type: 'string', enum: ['replace', 'insert_after', 'delete'] },
            pos: { type: 'string', required: true },
            end_pos: { type: 'string' },
            lines: { type: 'array', items: { type: 'string' } },
          },
        },
      },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          path: { type: 'string', required: true },
          changed: { type: 'boolean', required: true },
          diagnostics: { type: 'array', required: true, items: { type: 'string' } },
          revertId: { oneOf: [{ type: 'string' }, { type: 'null' }], required: true },
          snapshotId: { oneOf: [{ type: 'string' }, { type: 'null' }], required: true },
          preview: { type: 'string', required: true },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: [
          value.changed ? `Edited ${value.path}.` : `No change to ${value.path}.`,
          ...value.diagnostics,
          value.preview,
        ].filter(part => part.length > 0).join('\n'),
      }],
    },
    async execute(args, exec) {
      if (args.edits.length === 0) throw new ToolArgsError(['edits must contain at least one edit'])
      const sandboxPolicy = resolvePolicy(exec)
      const target = await resolveToolPath(ctx, args.path, exec)
      let intent
      try {
        intent = await ctx.waterfall('fs/edit-intent', target, exec, () => undefined)
      } catch (error: unknown) {
        throw mapIntentError(error, target.displayPath)
      }
      const info = await statRegularFile(ctx, target, exec)
      const before = await ctx.fs.readText(target, exec.signal)
      const plan = planHashlineEdits(before, args.edits, config.hashLen)
      const key = `${exec.agent?.id ?? ''}\0${ctx.fs.processPath(target)}`
      if (!plan.changed) {
        const count = (noopCounts.get(key) ?? 0) + 1
        noopCounts.set(key, count)
        if (count >= config.maxNoopEdits) {
          throw new HashlineError(`[E_NOOP_LOOP] ${count} consecutive identical no-op edits blocked.`, 'HASHLINE_NOOP_LOOP')
        }
        return { path: target.displayPath, changed: false, diagnostics: [], revertId: null, snapshotId: null, preview: '' }
      }
      noopCounts.delete(key)
      // Capture the bytes this edit replaces BEFORE the write; a failed write must not leave a revertable snapshot.
      const revertId = snapshots.capture(target, before, sandboxPolicy)
      let outcome
      try {
        outcome = await ctx.fs.writeText(
          target,
          plan.content,
          { kind: 'replaceIfVersion', version: intent?.version ?? info.version },
          exec.signal,
          sandboxPolicy,
        )
      } catch (error: unknown) {
        snapshots.discard(revertId)
        throw mapWriteError(error, sandboxPolicy)
      }
      snapshots.seal(revertId, outcome.version)
      ctx.emit('fs/observed', target, { kind: 'present', version: outcome.version }, exec)
      const cwd = exec.agent === undefined ? process.cwd() : await ctx.workingDirectory.ensure(exec.agent, exec.signal)
      const diagnostics = await quickDiagnostics(ctx, target.displayPath, plan.content, {
        signal: exec.signal,
        cwd,
        timeoutMs: config.diagnosticsTimeoutMs,
      })
      const preview = formatHashline(splitLines(plan.content).lines, { hashLen: config.hashLen }).slice(0, config.previewChars)
      return { path: target.displayPath, changed: true, diagnostics, revertId, snapshotId: revertId, preview }
    },
    presentCall: args => ({ card: 'generic', title: `edit ${args.path}`, kind: 'edit', locations: [{ path: args.path }] }),
  }))
}
