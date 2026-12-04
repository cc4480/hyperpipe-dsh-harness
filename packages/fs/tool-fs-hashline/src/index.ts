/**
 * Model-facing `LINE#HASH` read, search and edit tools over the Harness filesystem seam.
 * @module @deepseek-ai/dsh-tool-fs-hashline
 */

export { HASH_ALPHABET, HashlineError, formatHashline, joinLines, lineHash, parseAnchor, splitLines } from './hash.ts'
export type { FormatHashlineOptions, HashlineErrorCode, SplitLines } from './hash.ts'
export { planHashlineEdits } from './edit.ts'
export type { HashlineEdit, HashlinePlan } from './edit.ts'
