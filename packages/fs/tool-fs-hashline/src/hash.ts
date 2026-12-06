/**
 * `LINE#HASH` anchors, byte-compatible with HyperPipe-MCP3 v0.3 `hashline.py`.
 * @module @deepseek-ai/dsh-tool-fs-hashline/hash
 */

import { blake2b } from '@noble/hashes/blake2.js'
import { HarnessError } from '@deepseek-ai/dsh-llm'

/** The 16 unambiguous anchor characters; a hash character is `HASH_ALPHABET[nibble]`. */
export const HASH_ALPHABET = 'ZPMQVRWSNKTXJBYH'

/** Stable codes for expected hashline failures. */
export type HashlineErrorCode =
  | 'HASHLINE_STALE_ANCHOR'
  | 'HASHLINE_INVALID_PATCH'
  | 'HASHLINE_NOOP_LOOP'
  | 'HASHLINE_FILE_CHANGED'

/** Typed hashline failure; its message starts with the v0.3 bracket tag, such as `[E_STALE_ANCHOR]`. */
export class HashlineError extends HarnessError {
  override readonly code: HashlineErrorCode

  constructor(message: string, code: HashlineErrorCode, options?: ErrorOptions) {
    super(message, code, options)
    this.name = 'HashlineError'
    this.code = code
  }
}

/** Line content split on `\n`, with the line ending style needed to rejoin it exactly. */
export interface SplitLines {
  /** Lines without their terminators. */
  lines: string[]
  /** Each line's own terminator, `''` for a final line without one. */
  endings: string[]
  /** The file's dominant terminator, used for lines without one of their own; the first break's style breaks a tie. */
  eol: '\n' | '\r\n'
  /** Whether the content ends with a line terminator. */
  trailingNewline: boolean
}

const TEXT_ENCODER = new TextEncoder()
const TRAILING_EOL = /[\r\n]+$/

/**
 * Short deterministic hash of one line, ignoring trailing `\r`/`\n` characters.
 * @param text - the line content.
 * @param hashLen - anchor characters, 1 to 8 (default 2).
 * @returns `hashLen` characters from {@link HASH_ALPHABET}.
 * @throws RangeError when `hashLen` is outside 1 to 8.
 */
export function lineHash(text: string, hashLen = 2): string {
  if (!Number.isInteger(hashLen) || hashLen < 1 || hashLen > 8) {
    throw new RangeError(`hashLen must be an integer from 1 to 8, got ${hashLen}`)
  }
  const digest = blake2b(TEXT_ENCODER.encode(text.replace(TRAILING_EOL, '')), { dkLen: 4 })
  let value = new DataView(digest.buffer, digest.byteOffset, 4).getUint32(0, false)
  let out = ''
  for (let index = 0; index < hashLen; index++) {
    out += HASH_ALPHABET.charAt(value & 0xf)
    value >>>= 4
  }
  return out
}

/**
 * Split content into lines on `\n`, matching ripgrep's line numbering.
 * @param content - the file text.
 * @returns the lines and the ending style to rejoin them.
 */
export function splitLines(content: string): SplitLines {
  if (content.length === 0) return { lines: [], endings: [], eol: '\n', trailingNewline: false }
  const trailingNewline = content.endsWith('\n')
  const body = trailingNewline ? content.slice(0, -1) : content
  const segments = body.split('\n')
  const lines: string[] = []
  const endings: string[] = []
  let crlf = 0
  for (const [index, raw] of segments.entries()) {
    if (index === segments.length - 1 && !trailingNewline) {
      // The final segment has no terminator; a trailing `\r` there is content, as ripgrep reads it.
      lines.push(raw)
      endings.push('')
    } else if (raw.endsWith('\r')) {
      lines.push(raw.slice(0, -1))
      endings.push('\r\n')
      crlf++
    } else {
      lines.push(raw)
      endings.push('\n')
    }
  }
  const lf = endings.filter(ending => ending === '\n').length
  const firstBreak = content.indexOf('\n')
  const firstIsCrlf = firstBreak > 0 && content[firstBreak - 1] === '\r'
  const eol = crlf > lf || (crlf === lf && firstIsCrlf) ? '\r\n' : '\n'
  return { lines, endings, eol, trailingNewline }
}

/**
 * Rejoin lines with their recorded ending style.
 * @param parts - the output of {@link splitLines}, possibly with edited lines.
 * @returns the file text.
 */
export function joinLines(parts: Pick<SplitLines, 'lines' | 'endings' | 'eol' | 'trailingNewline'>): string {
  const last = parts.lines.length - 1
  if (last < 0) return ''
  let out = ''
  for (const [index, line] of parts.lines.entries()) {
    const own = parts.endings[index] as string
    const ending = index < last || parts.trailingNewline ? (own === '' ? parts.eol : own) : ''
    out += line + ending
  }
  return out
}

/** Options for {@link formatHashline}. */
export interface FormatHashlineOptions {
  /** Anchor characters (default 2). */
  hashLen?: number
  /** Line number of the first given line (default 1). */
  firstLine?: number
  /** Total lines in the file, used for the number column width (default the given count). */
  totalLines?: number
}

/**
 * Prefix each line with `LINE#HASH: `, the format `pc_read_file` returns.
 * @param lines - the lines to format.
 * @param options - hash length and window position.
 * @returns rows joined by `\n`.
 */
export function formatHashline(lines: readonly string[], options: FormatHashlineOptions = {}): string {
  const firstLine = options.firstLine ?? 1
  const width = Math.max(2, String(options.totalLines ?? lines.length).length)
  return lines
    .map((line, index) => `${String(firstLine + index).padStart(width)}#${lineHash(line, options.hashLen)}: ${line}`)
    .join('\n')
}

/**
 * Parse a `LINE#HASH` anchor.
 * @param anchor - such as `12#KT`.
 * @returns the 1-based line number and hash.
 * @throws HashlineError `HASHLINE_INVALID_PATCH` when the anchor is malformed.
 */
export function parseAnchor(anchor: string): { line: number; hash: string } {
  const separator = anchor.indexOf('#')
  const lineText = separator < 0 ? '' : anchor.slice(0, separator).trim()
  if (separator < 0 || !/^\d+$/.test(lineText) || Number(lineText) < 1) {
    throw new HashlineError(`[E_INVALID_PATCH] Expected LINE#HASH anchor, got '${anchor}'`, 'HASHLINE_INVALID_PATCH')
  }
  return { line: Number(lineText), hash: anchor.slice(separator + 1).trim() }
}
