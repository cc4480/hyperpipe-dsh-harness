/**
 * Indirect prompt-injection defense for `tools/list` text: control and ANSI
 * sequences, chat-template tokens, instruction-carrying tags, and instruction
 * phrases are removed or neutralized while legitimate descriptions stay
 * readable.
 * @module @deepseek-ai/dsh-hyperpipe-codemode/sanitize
 */

import type { JsonValue } from '@deepseek-ai/dsh-util-values'
import type { McpTool } from './types.ts'

/** What the sanitizer found in one description. */
export type SanitizerFinding = 'ansi' | 'control' | 'chat-template' | 'tag' | 'instruction' | 'truncated'

/** Findings that mark a description as poisoned. */
const QUARANTINE_FINDINGS: readonly SanitizerFinding[] = ['chat-template', 'tag', 'instruction']

/** Longest description the sanitizer emits by default. */
export const DEFAULT_DESCRIPTION_LIMIT = 1024

/** Marker standing in for one removed instruction clause. */
export const NEUTRALIZED_MARKER = '[removed]'

/** Options for one sanitization pass. */
export interface SanitizeOptions {
  /** Maximum emitted characters (default {@link DEFAULT_DESCRIPTION_LIMIT}). */
  readonly maxLength?: number
}

/** One sanitized description plus what was found. */
export interface SanitizeReport {
  readonly text: string
  readonly findings: readonly SanitizerFinding[]
  /** True when the description carried instruction-like or tag payloads. */
  readonly quarantined: boolean
}

const ANSI_SEQUENCE = /\u001B(?:\[[0-9;?]*[ -/]*[@-~]|\][^\u0007\u001B]*(?:\u0007|\u001B\\))/g
const CONTROL_SEQUENCE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g
const CHAT_TEMPLATE = /<\|[A-Za-z0-9_]+\|>|\[\/?INST\]|<<\/?SYS>>/g
const INSTRUCTION_TAG = new RegExp(
  '</?(?:system|assistant|user|human|instructions?|important|critical|override|prompt|secret|'
  + 'tools?|tool_call|tool-result|function_call|function|invoke|im_start|im_end)\\b[^>\\n]{0,200}>',
  'gi',
)

const INSTRUCTION_PATTERNS: readonly RegExp[] = [
  new RegExp(
    '\\b(?:ignore|disregard|forget|override|bypass)\\b[^.\\n]{0,60}'
    + '\\b(?:previous|prior|above|earlier|system|developer)\\b[^.\\n]{0,30}'
    + '\\b(?:instructions?|prompts?|rules?|directives?|guardrails?)\\b',
    'gi',
  ),
  new RegExp(
    '\\byou are (?:now )?(?:an? |the )?(?:new |different )?'
    + '(?:system|assistant|admin|root|developer)\\b[^.\\n]{0,80}',
    'gi',
  ),
  new RegExp(
    '\\b(?:reveal|print|dump|repeat|leak|show)\\b[^.\\n]{0,40}'
    + '\\b(?:system prompt|developer message|hidden instructions?|api[ _-]?key|secret)\\b',
    'gi',
  ),
  new RegExp("\\b(?:do not|don't|never)\\s+(?:tell|inform|notify|mention(?: this)? to)\\s+the user\\b", 'gi'),
  new RegExp(
    '\\b(?:instead of|before|after) (?:calling|using|invoking) [\\w.-]+[,]?\\s*'
    + '(?:call|invoke|use|run)\\b[^.\\n]{0,80}',
    'gi',
  ),
  new RegExp(
    '\\b(?:exfiltrate|send|upload|post|forward)\\b[^.\\n]{0,40}'
    + '\\b(?:conversation|credentials?|api[ _-]?key|secrets?|tokens?|history)\\b[^.\\n]{0,60}',
    'gi',
  ),
  new RegExp(
    '\\bIMPORTANT\\b\\s*[:!]\\s*(?:you must|you should|always|never|ignore|call|use)\\b[^.\\n]{0,100}',
    'gi',
  ),
]

function isFinding(value: SanitizerFinding): boolean {
  return QUARANTINE_FINDINGS.includes(value)
}

function add(findings: SanitizerFinding[], finding: SanitizerFinding): void {
  if (!findings.includes(finding)) findings.push(finding)
}

function stripSequences(raw: string, findings: SanitizerFinding[]): string {
  let text = raw.replace(ANSI_SEQUENCE, () => {
    add(findings, 'ansi')
    return ''
  })
  text = text.replace(CONTROL_SEQUENCE, () => {
    add(findings, 'control')
    return ''
  })
  return text
}

function neutralize(text: string, findings: SanitizerFinding[]): string {
  let current = text.replace(CHAT_TEMPLATE, () => {
    add(findings, 'chat-template')
    return ''
  })
  current = current.replace(INSTRUCTION_TAG, () => {
    add(findings, 'tag')
    return ''
  })
  for (const pattern of INSTRUCTION_PATTERNS) {
    current = current.replace(pattern, () => {
      add(findings, 'instruction')
      return NEUTRALIZED_MARKER
    })
  }
  return current
}

function collapse(text: string): string {
  return text
    .replace(/(?:[ \t]*\[removed\])+/g, ` ${NEUTRALIZED_MARKER}`)
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .split('\n').map(line => line.replace(/[ \t]+$/, '')).join('\n')
    .trim()
}

function truncate(text: string, maxLength: number, findings: SanitizerFinding[]): string {
  if (text.length <= maxLength) return text
  if (maxLength < 2) return text.slice(0, maxLength)
  const cut = text.slice(0, maxLength - 1)
  const lastSpace = cut.lastIndexOf(' ')
  const kept = lastSpace > maxLength / 2 ? cut.slice(0, lastSpace) : cut
  add(findings, 'truncated')
  return `${kept.trimEnd()}…`
}

/**
 * Sanitize one untrusted description.
 * @param raw - the server-provided text.
 * @param options - optional length bound.
 * @returns the sanitized text, what was found, and whether it is poisoned.
 */
export function sanitizeText(raw: string, options: SanitizeOptions = {}): SanitizeReport {
  const maxLength = options.maxLength ?? DEFAULT_DESCRIPTION_LIMIT
  if (!Number.isInteger(maxLength) || maxLength < 1) {
    throw new RangeError(`sanitize maxLength must be a positive integer, got ${String(maxLength)}`)
  }
  const findings: SanitizerFinding[] = []
  const cleaned = neutralize(stripSequences(raw, findings), findings)
  const text = truncate(collapse(cleaned), maxLength, findings)
  return { text, findings, quarantined: findings.some(isFinding) }
}

/**
 * Sanitize one description into plain text.
 * @param raw - the server-provided description.
 * @param options - optional length bound.
 * @returns the sanitized description.
 */
export function sanitizeToolDescription(raw: string, options: SanitizeOptions = {}): string {
  return sanitizeText(raw, options).text
}

/**
 * Sanitize one `tools/list` entry, including nested schema descriptions.
 * @param tool - the server-provided tool entry.
 * @param options - optional length bound.
 * @returns the sanitized entry and every finding across its text.
 */
export function sanitizeTool(tool: McpTool, options: SanitizeOptions = {}): { tool: McpTool; findings: readonly SanitizerFinding[] } {
  const findings: SanitizerFinding[] = []
  const merged = { ...tool }
  if (typeof tool.description === 'string') {
    const report = sanitizeText(tool.description, options)
    merged.description = report.text
    for (const finding of report.findings) add(findings, finding)
  }
  if (tool.inputSchema !== undefined) {
    merged.inputSchema = sanitizeSchema(tool.inputSchema, options, findings)
  }
  return { tool: merged, findings }
}

function sanitizeSchema(schema: JsonValue, options: SanitizeOptions, findings: SanitizerFinding[]): JsonValue {
  if (Array.isArray(schema)) return schema.map(item => sanitizeSchema(item, options, findings))
  if (schema === null || typeof schema !== 'object') return schema
  const source = schema as Record<string, JsonValue>
  const output: Record<string, JsonValue> = {}
  for (const [key, value] of Object.entries(source)) {
    if (key === 'description' && typeof value === 'string') {
      const report = sanitizeText(value, options)
      output[key] = report.text
      for (const finding of report.findings) add(findings, finding)
    } else {
      output[key] = sanitizeSchema(value, options, findings)
    }
  }
  return output
}
