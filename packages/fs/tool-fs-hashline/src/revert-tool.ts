/**
 * The model-facing `pc_revert_hashline` tool: undo `pc_edit_hashline` calls by
 * the `revertId` they returned, newest edit first.
 * @module @deepseek-ai/dsh-tool-fs-hashline/revert-tool
 */

import type { Context } from '@deepseek-ai/cordis'
import { brandString } from '@deepseek-ai/dsh-brand'
import { ToolArgsError, defineTool } from '@deepseek-ai/dsh-tools'
import type { HashlineSnapshots, SnapshotId } from './snapshots.ts'

/** Canonical `pc_revert_hashline` value. */
export interface RevertResult {
  /** Ids this call restored to their pre-edit bytes. */
  restored: string[]
  /** Ids already at their pre-edit bytes, left untouched. */
  unchanged: string[]
  /** Files the reverted edits touched, in first-touched order. */
  paths: string[]
}

function renderRevert(value: RevertResult): string {
  const parts = [
    value.restored.length === 0 ? 'No file changed.' : `Reverted ${value.restored.length} edit(s) in ${value.paths.join(', ')}.`,
  ]
  if (value.unchanged.length > 0) parts.push(`${value.unchanged.length} edit(s) were already reverted.`)
  return parts.join('\n')
}

/**
 * Register `pc_revert_hashline`.
 * @param ctx - the plugin context.
 * @param snapshots - the store the edit tool records pre-edit bytes in.
 */
export function registerRevertTool(ctx: Context, snapshots: HashlineSnapshots): void {
  ctx.tools.register(defineTool({
    name: 'pc_revert_hashline',
    description: 'Revert pc_edit_hashline calls by the revertId each returned. Restores the exact pre-edit bytes, newest edit first; reverting an already-reverted id is a no-op. Refuses with [E_FILE_CHANGED] when the file changed since the edit.',
    parameters: {
      edit_ids: {
        type: 'array',
        required: true,
        description: 'revertId values from pc_edit_hashline, in the order the edits were applied.',
        items: { type: 'string' },
      },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          restored: { type: 'array', required: true, items: { type: 'string' } },
          unchanged: { type: 'array', required: true, items: { type: 'string' } },
          paths: { type: 'array', required: true, items: { type: 'string' } },
        },
      },
      render: (_args, value) => [{ type: 'text', text: renderRevert(value) }],
    },
    async execute(args, exec) {
      if (args.edit_ids.length === 0) throw new ToolArgsError(['edit_ids must contain at least one revert id'])
      if (args.edit_ids.some(id => id.trim().length === 0)) throw new ToolArgsError(['edit_ids must not contain blank ids'])
      // Rebuild the branded ids; an unknown id is rejected by rollbackMany before anything is written.
      const ids = args.edit_ids.map(id => brandString<SnapshotId>(id))
      const result = await snapshots.rollbackMany(ids, exec.signal)
      const value: RevertResult = { restored: [], unchanged: [], paths: [] }
      const seen = new Set<string>()
      for (const entry of result.entries) {
        const path = entry.target.displayPath
        if (!seen.has(path)) {
          seen.add(path)
          value.paths.push(path)
        }
        ctx.emit('fs/observed', entry.target, { kind: 'present', version: entry.version }, exec)
        if (entry.restored) value.restored.push(entry.id)
        else value.unchanged.push(entry.id)
      }
      return value
    },
    presentCall: args => ({ card: 'generic', title: `revert ${args.edit_ids.length} edit(s)`, kind: 'edit' }),
  }))
}
