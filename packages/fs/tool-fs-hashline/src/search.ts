/**
 * The model-facing `pc_search_files` tool: native ripgrep search whose matches
 * carry `LINE#HASH` anchors, so a search result can be edited without a read.
 * @module @deepseek-ai/dsh-tool-fs-hashline/search
 */

import type { Context } from '@deepseek-ai/cordis'
import {
  GREP_MAX_LINE_BYTES,
  GREP_MAX_MATCHES,
  RAW_OUTPUT_MAX_BYTES,
  SEARCH_GRACE_MS,
  SEARCH_STDERR_MAX_BYTES,
  SEARCH_TIMEOUT_MS,
  buildGrepCommand,
  parseGrepArgs,
  parseGrepMatches,
  previewLine,
  runRipgrep,
  toWorkdirRelative,
} from '@deepseek-ai/dsh-tool-fs-search'
import { defineTool } from '@deepseek-ai/dsh-tools'
import { lineHash } from './hash.ts'

/** The placeholder `parseGrepMatches` substitutes for a line that is not valid UTF-8. */
const NON_UTF8_LINE = '(line is not valid UTF-8)'

/** One anchored search match; `anchor` is null when the line is not valid UTF-8. */
export interface SearchMatch {
  path: string
  line: number
  anchor: string | null
  text: string
}

/** Canonical `pc_search_files` value. */
export interface SearchResult {
  matches: SearchMatch[]
  truncated: boolean
}

function renderSearch(value: SearchResult): string {
  if (value.matches.length === 0) return 'No matches found.'
  const byFile = new Map<string, SearchMatch[]>()
  for (const match of value.matches) {
    const group = byFile.get(match.path)
    if (group === undefined) byFile.set(match.path, [match])
    else group.push(match)
  }
  const sections = [...byFile].map(([path, matches]) =>
    [path, ...matches.map(match => `  ${match.anchor ?? String(match.line)}: ${match.text}`)].join('\n'))
  const body = sections.join('\n')
  return value.truncated ? `${body}\n... truncated at ${value.matches.length} matches; narrow the pattern or path` : body
}

/**
 * Register `pc_search_files`.
 * @param ctx - the plugin context.
 * @param config - the anchor hash length.
 */
export function registerSearchTool(ctx: Context, config: { hashLen: number }): void {
  ctx.tools.register(defineTool({
    name: 'pc_search_files',
    description: 'Search file contents with a ripgrep regular expression. Each match carries a `LINE#HASH` anchor usable directly with pc_edit_hashline.',
    timeoutMs: SEARCH_TIMEOUT_MS,
    parameters: {
      pattern: { type: 'string', required: true, description: 'Ripgrep regular expression.' },
      path: { type: 'string', description: 'File or directory to search (default the working directory).' },
      include: { type: 'string', description: 'Glob of files to include, such as `*.py`.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          matches: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                path: { type: 'string', required: true },
                line: { type: 'integer', required: true },
                anchor: { oneOf: [{ type: 'string' }, { type: 'null' }], required: true },
                text: { type: 'string', required: true },
              },
            },
          },
          truncated: { type: 'boolean', required: true },
        },
      },
      render: (_args, value) => [{ type: 'text', text: renderSearch(value) }],
    },
    async execute(args, exec) {
      const input = parseGrepArgs(args)
      const run = await runRipgrep(ctx, exec, 'pc_search_files', buildGrepCommand(input), RAW_OUTPUT_MAX_BYTES, SEARCH_GRACE_MS, SEARCH_STDERR_MAX_BYTES)
      if (run.noMatches) return { matches: [], truncated: false }
      const all = parseGrepMatches(run.stdout)
      const matches = all.slice(0, GREP_MAX_MATCHES).map(match => ({
        path: toWorkdirRelative(match.path, run.workdir),
        line: match.lineNumber,
        anchor: match.line === NON_UTF8_LINE ? null : `${match.lineNumber}#${lineHash(match.line, config.hashLen)}`,
        text: previewLine(match.line, GREP_MAX_LINE_BYTES),
      }))
      return { matches, truncated: all.length > GREP_MAX_MATCHES }
    },
    presentCall: args => ({ card: 'generic', title: `search ${args.pattern}`, kind: 'search' }),
  }))
}
