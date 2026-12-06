/**
 * Pure `LINE#HASH` edit planning: validate every edit against the original
 * content, then apply bottom-up so original line numbers stay valid.
 * @module @deepseek-ai/dsh-tool-fs-hashline/edit
 */

import { HashlineError, joinLines, lineHash, parseAnchor, splitLines } from './hash.ts'

/** One anchored edit; field names match HyperPipe-MCP3 v0.3 so model programs transfer. */
export interface HashlineEdit {
  /** `replace` (default), `insert_after` or `delete`. */
  op?: 'replace' | 'insert_after' | 'delete'
  /** First anchored line, such as `12#KT`. */
  pos: string
  /** Last anchored line; defaults to `pos`. */
  end_pos?: string
  /** Literal replacement or inserted lines; defaults to none. */
  lines?: readonly string[]
}

/** The planned file content. */
export interface HashlinePlan {
  /** The content after every edit. */
  content: string
  /** Whether the content differs from the input. */
  changed: boolean
}

interface ParsedEdit {
  op: 'replace' | 'insert_after' | 'delete'
  start: number
  end: number
  lines: readonly string[]
}

const DIFF_PREFIXES = ['+++ ', '--- ', '@@ ']
const ANCHOR_PREFIX = /^\s*\d+#[ZPMQVRWSNKTXJBYH]+: /
const OPS = new Set(['replace', 'insert_after', 'delete'])

function invalidPatch(detail: string): HashlineError {
  return new HashlineError(`[E_INVALID_PATCH] ${detail}`, 'HASHLINE_INVALID_PATCH')
}

function staleAnchor(detail: string): HashlineError {
  return new HashlineError(`[E_STALE_ANCHOR] ${detail}`, 'HASHLINE_STALE_ANCHOR')
}

function parseEdit(edit: HashlineEdit, lines: readonly string[], hashLen: number): ParsedEdit {
  const op = edit.op ?? 'replace'
  if (!OPS.has(op)) throw invalidPatch(`Unsupported hashline op: ${op}`)
  const newLines = edit.lines ?? []
  for (const line of newLines) {
    if (DIFF_PREFIXES.some(prefix => line.startsWith(prefix)) || ANCHOR_PREFIX.test(line)) {
      throw invalidPatch('Patch contains diff/hashline prefixes; send literal code.')
    }
  }
  const endPos = edit.end_pos ?? edit.pos
  const start = parseAnchor(edit.pos)
  const end = parseAnchor(endPos)
  if (end.line > lines.length || start.line > end.line) {
    throw staleAnchor(`Anchor range ${edit.pos}..${endPos} out of bounds (file has ${lines.length} lines).`)
  }
  if (lineHash(lines[start.line - 1] as string, hashLen) !== start.hash) {
    throw staleAnchor(`Line ${start.line} changed; re-read file before editing.`)
  }
  if (lineHash(lines[end.line - 1] as string, hashLen) !== end.hash) {
    throw staleAnchor(`End line ${end.line} changed; re-read file before editing.`)
  }
  return { op, start: start.line, end: end.line, lines: newLines }
}

function occupied(edit: ParsedEdit): [number, number] {
  return edit.op === 'insert_after' ? [edit.end, edit.end] : [edit.start, edit.end]
}

/**
 * Validate and apply anchored edits to file content.
 * @param content - the original file text.
 * @param edits - the edits, all anchored against `content`.
 * @param hashLen - anchor characters (default 2).
 * @returns the new content and whether it changed.
 * @throws HashlineError `HASHLINE_STALE_ANCHOR` or `HASHLINE_INVALID_PATCH` before any edit applies.
 */
export function planHashlineEdits(content: string, edits: readonly HashlineEdit[], hashLen = 2): HashlinePlan {
  const parts = splitLines(content)
  const parsed = edits.map(edit => parseEdit(edit, parts.lines, hashLen))
  const ranges = parsed.map(occupied).sort((left, right) => left[0] - right[0])
  for (let index = 1; index < ranges.length; index++) {
    const previous = ranges[index - 1] as [number, number]
    const current = ranges[index] as [number, number]
    if (current[0] <= previous[1]) {
      throw invalidPatch(`Overlapping edits at lines ${previous[0]}..${previous[1]} and ${current[0]}..${current[1]}.`)
    }
  }
  const lines = [...parts.lines]
  const endings = [...parts.endings]
  // Apply from the bottom by the position each edit occupies, so an insert after a range end lands after that line.
  for (const edit of [...parsed].sort((left, right) => occupied(right)[0] - occupied(left)[0])) {
    switch (edit.op) {
      case 'replace': {
        const replaced = endings.slice(edit.start - 1, edit.end)
        const newEndings = edit.lines.map((_, index) => replaced[Math.min(index, replaced.length - 1)] as string)
        lines.splice(edit.start - 1, edit.end - edit.start + 1, ...edit.lines)
        endings.splice(edit.start - 1, edit.end - edit.start + 1, ...newEndings)
        break
      }
      case 'insert_after': {
        const ending = endings[edit.end - 1] as string
        lines.splice(edit.end, 0, ...edit.lines)
        endings.splice(edit.end, 0, ...edit.lines.map(() => ending))
        break
      }
      case 'delete':
        lines.splice(edit.start - 1, edit.end - edit.start + 1)
        endings.splice(edit.start - 1, edit.end - edit.start + 1)
        break
    }
  }
  const next = joinLines({ ...parts, lines, endings })
  return { content: next, changed: next !== content }
}
