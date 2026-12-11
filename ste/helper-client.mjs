/** STE converter client (was: helper-0.8b client; model removed
 * 2026-12-11 per Carlos — it degenerated on double-compress).
 * Same runJob API, now deterministic rules via ste-converter.
 * SUMMARIZE/REWRITE/COMPRESS real; QUERY/PICK/DRAFT return NONE. */
import { runJob as converterRunJob, convert, summarize } from '../ste-converter/converter.mjs'

const JOBS = new Set(['QUERY', 'PICK', 'DRAFT', 'SUMMARIZE', 'COMPRESS', 'REWRITE'])

export function tagJob(job, body) {
  const tag = JOBS.has(job) ? job : 'NONE'
  return { tag, text: tag === 'NONE' ? 'NONE' : `${tag}\n${body}` }
}

/** Run one STE job. Returns {ok, output, ms, promptTokens, completionTokens, job}. */
export async function runJob(job, body, opts = {}) {
  const { tag } = tagJob(job, body)
  const t0 = Date.now()
  if (tag === 'NONE') return { ok: true, output: 'NONE', ms: 0, promptTokens: 0, completionTokens: 0, job: tag }
  const output = converterRunJob(tag, body)
  return { ok: output.length > 0, output, ms: Date.now() - t0, promptTokens: 0, completionTokens: 0, job: tag }
}

export { convert, summarize }
