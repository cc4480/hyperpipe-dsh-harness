/**
 * The model-facing `pc_read_file` tool: file lines with `LINE#HASH` anchors.
 * @module @deepseek-ai/dsh-tool-fs-hashline/read
 */

import type { Context } from '@deepseek-ai/cordis'
import { ToolArgsError, defineTool } from '@deepseek-ai/dsh-tools'
import { lineHash, splitLines } from './hash.ts'
import { resolveToolPath, statRegularFile } from './paths.ts'

/** Settings the read tool needs from the plugin config. */
export interface ReadToolConfig {
  hashLen: number
  maxOutputChars: number
}

/** One anchored line of a read result. */
export interface AnchoredLine {
  line: number
  anchor: string
  text: string
}

/** Canonical `pc_read_file` value. */
export interface ReadResult {
  path: string
  totalLines: number
  offset: number
  lines: AnchoredLine[]
  truncated: boolean
}

function renderRead(value: ReadResult): string {
  // Rows come from the stored anchors, which hash each whole line even when its text was cut.
  const width = Math.max(2, String(value.totalLines).length)
  const rows = value.lines
    .map(line => `${String(line.line).padStart(width)}#${line.anchor.slice(line.anchor.indexOf('#') + 1)}: ${line.text}`)
    .join('\n')
  if (!value.truncated) return rows
  const next = value.offset + value.lines.length
  return `${rows}\n... truncated; continue with offset=${next}`
}

/** Marks a line whose text a read cut to fit the output budget; its anchor still hashes the whole line. */
const LINE_CUT_MARK = ' … (line truncated)'

/**
 * Register `pc_read_file`.
 * @param ctx - the plugin context.
 * @param config - hash length and output cap.
 */
export function registerReadTool(ctx: Context, config: ReadToolConfig): void {
  ctx.tools.register(defineTool({
    name: 'pc_read_file',
    description: 'Read a file. Every line is prefixed `LINE#HASH: `; pass those anchors to pc_edit_hashline. Use offset and limit for large files.',
    parameters: {
      path: { type: 'string', required: true, description: 'Absolute path, or a path relative to the working directory.' },
      offset: { type: 'integer', description: '1-based first line (default 1).' },
      limit: { type: 'integer', description: 'Maximum lines to return.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          path: { type: 'string', required: true },
          totalLines: { type: 'integer', required: true },
          offset: { type: 'integer', required: true },
          lines: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                line: { type: 'integer', required: true },
                anchor: { type: 'string', required: true },
                text: { type: 'string', required: true },
              },
            },
          },
          truncated: { type: 'boolean', required: true },
        },
      },
      render: (_args, value) => [{ type: 'text', text: renderRead(value) }],
    },
    async execute(args, exec) {
      const offset = args.offset ?? 1
      if (offset < 1) throw new ToolArgsError([`offset must be at least 1, got ${offset}`])
      if (args.limit !== undefined && args.limit < 1) throw new ToolArgsError([`limit must be at least 1, got ${args.limit}`])
      const target = await resolveToolPath(ctx, args.path, exec)
      const info = await statRegularFile(ctx, target, exec)
      const content = await ctx.fs.readText(target, exec.signal)
      ctx.emit('fs/observed', target, { kind: 'present', version: info.version }, exec)
      const all = splitLines(content).lines
      if (all.length > 0 && offset > all.length) {
        throw new ToolArgsError([`offset ${offset} is past the end of the file (${all.length} lines)`])
      }
      const window = all.slice(offset - 1, args.limit === undefined ? undefined : offset - 1 + args.limit)
      const width = Math.max(2, String(all.length).length)
      const lines: AnchoredLine[] = []
      let used = 0
      let truncated = false
      for (const [index, text] of window.entries()) {
        const line = offset + index
        const hash = lineHash(text, config.hashLen)
        const anchor = `${line}#${hash}`
        const prefix = `${String(line).padStart(width)}#${hash}: `
        used += prefix.length + text.length + 1
        if (used > config.maxOutputChars) {
          truncated = true
          // The first line always comes back, its text cut, so a line over budget can still be anchored and edited.
          if (lines.length === 0) {
            const room = Math.max(0, config.maxOutputChars - prefix.length - LINE_CUT_MARK.length - 1)
            lines.push({ line, anchor, text: text.slice(0, room) + LINE_CUT_MARK })
          }
          break
        }
        lines.push({ line, anchor, text })
      }
      return { path: target.displayPath, totalLines: all.length, offset, lines, truncated }
    },
    presentCall: args => ({ card: 'generic', title: `read ${args.path}`, kind: 'read', locations: [{ path: args.path }] }),
  }))
}
