/**
 * ste-compressor v3 (accuracy-first): large tool results are SUMMARIZE-d by
 * ste-converter (deterministic rules, NO model) before they stay in history.
 * Structured lines (listings, code, tables, key:value rows) stay verbatim;
 * IPs, file names, and identifiers are protected character-exact; Facts
 * keep line boundaries; every collapsed/dropped line is declared.
 *
 * Seam honesty: the only replace-capable seam today is the synchronous
 * `tools/post-execute` waterfall. True after-turn async rewrite of stored
 * results needs ONE new core event (see README "Seam analysis"); until
 * then this plugin compresses synchronously with a 120s timeout.
 * Prefetch note: compressing here means the current turn sees the summary
 * (not raw) — safer for tokens, slightly later latency. Fail-open always,
 * EXCEPT the spill: no replacement is accepted unless the original was
 * saved to disk first (fail-closed spill, so declared loss is recoverable).
 *
 * Guards: strict template, invented-number rejection, number-word
 * conversion before preserved-check, chunk+merge over 2 helper slots,
 * originals spilled to <spillDir> for audit. Zero dependencies.
 */
import { mkdirSync, writeFileSync, readdirSync, statSync, unlinkSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { summarize as steSummarize } from '../../ste-converter/converter.mjs'

export const name = 'ste-compressor'
export const inject = ['tools', 'sessions']

const DEFAULTS = {
  enabled: true,
  thresholdChars: 12000, // STE-lite (Carlos 2026-12-12): middle ground
  maxTokensPerCall: 400,
  maxOutputTokens: 300,
  slotContextTokens: 8192,
  outputReserveTokens: 300,
  skipTools: ['read', 'codemode_execute'], // STE-lite: never compress code-mode results
  appendNumbers: true,
  maxFacts: 48,
  maxFactChars: 6000,
  spillDir: '/home/celos/Desktop/hyperpipe-dsh-app/vault/logs/ste-originals',
  vaultSessionsDir: '/home/celos/Desktop/hyperpipe-dsh-app/vault/sessions',
  accountingLog: '/home/celos/Desktop/hyperpipe-dsh-app/vault/logs/ste-accounting.jsonl',
  maxConcurrency: 2,
  retentionDays: 30,
}

const NUMBER_WORDS = { zero:0, one:1, two:2, three:3, four:4, five:5, six:6, seven:7, eight:8, nine:9, ten:10, eleven:11, twelve:12, thirteen:13, fourteen:14, fifteen:15, sixteen:16, seventeen:17, eighteen:18, nineteen:19, twenty:20, thirty:30, forty:40, fifty:50, sixty:60, seventy:70, eighty:80, ninety:90, hundred:100, thousand:1000 }
/** Convert English number words (incl. "two hundred five") to numerals. */
export function wordsToNumerals(text) {
  return text.replace(/\b(?:zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)(?:[ -](?:one|two|three|four|five|six|seven|eight|nine))?(?:[ -]hundred(?:[ -](?:and[ -])?(?:(?:twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)(?:[ -](?:one|two|three|four|five|six|seven|eight|nine))?|(?:one|two|three|four|five|six|seven|eight|nine)))?)?(?:[ -]thousand)?\b/gi, (m) => {
    const parts = m.toLowerCase().replace(/-/g, ' ').split(/\s+/).filter(Boolean)
    let total = 0, current = 0, seen = false
    for (const w of parts) {
      if (w === 'and') continue
      if (NUMBER_WORDS[w] === undefined) return m
      seen = true
      if (w === 'hundred') current = (current || 1) * 100
      else if (w === 'thousand') { total += (current || 1) * 1000; current = 0 }
      else current += NUMBER_WORDS[w]
    }
    return seen ? String(total + current) : m
  })
}

export function pathTokens(text) { return new Set(text.match(/(?:~|\/|\.\/)[\w.\-~/]+/g) ?? []) }
export function numericTokens(text) {
  const found = new Set()
  for (const match of text.matchAll(/\d[\d,]*(?:\.\d+)?/g)) found.add(match[0].replaceAll(',', ''))
  return found
}
export function numbersPreserved(originalConverted, summary) {
  const inSummary = numericTokens(summary)
  for (const t of numericTokens(originalConverted)) if (!inSummary.has(t)) return false
  return true
}
export function inventedNumbers(originalConverted, summary) {
  const allowed = numericTokens(originalConverted)
  return [...numericTokens(summary)].filter(t => !allowed.has(t))
}

/** Declared-loss metadata: "(+N near-identical lines collapsed...)",
 * "(+N lines dropped...)", "(+N more in saved original)". These counts
 * describe the summary itself, not facts from the input, so the
 * invented-number guard must not treat them as invented facts. */
export function stripDeclaredCounts(body) {
  return body.replace(/\(\+\d+ (?:near-identical lines collapsed|lines dropped|more in saved original)[^)]*\)/g, '')
}

/** Split text into <=budgetChar chunks on line boundaries. */
export function chunkText(text, maxChars) {
  if (text.length <= maxChars) return [text]
  const chunks = [], lines = text.split('\n')
  let cur = ''
  for (const line of lines) {
    if (cur && cur.length + line.length + 1 > maxChars) { chunks.push(cur); cur = '' }
    cur += (cur ? '\n' : '') + line
    while (cur.length > maxChars) { chunks.push(cur.slice(0, maxChars)); cur = cur.slice(maxChars) }
  }
  if (cur) chunks.push(cur)
  return chunks
}

async function helperSummarize(sent, config, signal) {
  // Deterministic converter. No model, no HTTP, no loop possible.
  const summary = steSummarize(sent, { maxFacts: config.maxFacts, maxChars: config.maxFactChars })
  if (!summary.startsWith('Result: ')) return null
  return { summary, promptTokens: 0, completionTokens: 0 }
}

/** Merge per-chunk summaries into one template block. Keeps every fact
 * line (exact-deduped, original order), FAILED if any chunk FAILED, and
 * the first concrete Cause. No line-count cap: the shorter-than-original
 * guard downstream decides acceptance. */
export function mergeSummaries(summaries) {
  const factLines = []
  const seen = new Set()
  let failed = false
  let cause = 'NONE'
  for (const s of summaries) {
    const m = /^Result: (OK|FAILED)\nFacts: ([\s\S]*?)\nCause: ([^\n]*)$/.exec(s.trim())
    if (!m) return null
    if (m[1] === 'FAILED') failed = true
    if (cause === 'NONE' && m[3] && m[3] !== 'NONE' && m[3] !== 'UNKNOWN') cause = m[3]
    for (const line of m[2].split('\n')) {
      const key = line // exact-byte: case variants are distinct facts
      if (line && !seen.has(key)) { seen.add(key); factLines.push(line) }
    }
  }
  return `Result: ${failed ? 'FAILED' : 'OK'}\nFacts: ${factLines.join('\n')}\nCause: ${cause}`
}

function spillOriginal(text, meta) {
  try {
    mkdirSync(meta.spillDir, { recursive: true, mode: 0o700 })
    const stamp = new Date().toISOString().replace(/[:.]/g, '-')
    const file = join(meta.spillDir, `${stamp}-${meta.toolName ?? 'tool'}.txt`)
    writeFileSync(file, text, { mode: 0o600 })
    pruneSpill(meta)
    return file
  } catch { return null }
}

/** Retention (audit H1): prune spilled originals older than retentionDays
 * (default 30; <=0 disables). Fail-open: pruning never breaks compression.
 * Vault session notes are the permanent record and are never pruned here. */
function pruneSpill(meta) {
  try {
    const days = Number(meta.retentionDays)
    if (!Number.isFinite(days) || days <= 0) return
    const cutoff = Date.now() - days * 86400000
    for (const name of readdirSync(meta.spillDir)) {
      if (!name.endsWith('.txt')) continue
      const p = join(meta.spillDir, name)
      try { if (statSync(p).mtimeMs < cutoff) unlinkSync(p) } catch { /* keep on error */ }
    }
  } catch { /* fail-open */ }
}

/** Write one vault session note per compaction (blueprint S5 step: sessions/ notes). Fail-open. */
function writeVaultSessionNote(config, data) {
  try {
    const dir = config.vaultSessionsDir
    mkdirSync(dir, { recursive: true, mode: 0o700 })
    const stamp = new Date().toISOString().replace(/[:.]/g, '-')
    const file = join(dir, `${stamp}-compaction-${String(data.compactionId ?? 'x').slice(0, 8)}.md`)
    const body = [
      `# Compaction ${data.compactionId}`,
      `Date: ${new Date().toISOString()}`,
      `Route: ${data.provider}/${data.model}`,
      `Shadowed tokens: ${data.shadowedTokenCount}`,
      `Shadowed seqs: ${(data.shadowedSeqs ?? []).length}`,
      ``,
      data.summaryText,
      ``,
      `Links: [[INDEX]]`,
    ].join("\n")
    writeFileSync(file, body, { mode: 0o600 })
    return file
  } catch { return null }
}

/** Append one JSONL accounting line (blueprint S8). Fail-open. */
function appendAccounting(config, row) {
  try {
    mkdirSync(dirname(config.accountingLog), { recursive: true, mode: 0o700 })
    writeFileSync(config.accountingLog, JSON.stringify(row) + "\n", { flag: 'a', mode: 0o600 })
  } catch { /* fail-open */ }
}

/**
 * Compress text. Returns {replacement, receipt} or null (fail-open).
 * receipt: {originalChars, replacementChars, chunks, ms, promptTokens, completionTokens, spilledTo, guard}
 */
export async function compressTextDetailed(text, rawConfig = {}, signal, meta = {}) {
  const config = { ...DEFAULTS, ...rawConfig }
  const t0 = Date.now()
  try {
    const converted = wordsToNumerals(text)
    const promptTokens = 0 // converter: no prompt
    const budgetTokens = Math.max(512, config.slotContextTokens - promptTokens - config.outputReserveTokens)
    const budgetChars = Math.max(1024, Math.floor(budgetTokens * 2.2)) // conservative: ~4.5 chars/token worst-case filler text measured live
    const chunks = chunkText(converted, budgetChars)
    const summaries = []
    let pTok = 0, cTok = 0
    // 2-slot concurrency (helper service -np 2): run at most 2 in flight.
    let idx = 0
    const worker = async () => {
      while (idx < chunks.length) {
        const i = idx++
        const r = await helperSummarize(chunks[i], config, signal)
        if (!r) throw new Error('converter summarize failed on chunk ' + i)
        pTok += r.promptTokens; cTok += r.completionTokens
        summaries[i] = r.summary
      }
    }
    await Promise.all([worker(), worker()])
    let body = chunks.length > 1 ? mergeSummaries(summaries) : summaries[0]
    if (!body) return null
    if (inventedNumbers(converted, stripDeclaredCounts(body)).length > 0) return null
    // Append guards, capped: repetitive logs (step 0..199) must not
    // re-inflate the summary. Original is spilled to disk for audit.
    const CAP = 40
    let truncated = false
    const missingNumbers = [...numericTokens(converted)].filter(t => !numericTokens(body).has(t))
    if (missingNumbers.length > 0) {
      if (!config.appendNumbers) return null
      truncated = missingNumbers.length > CAP
      body += '\nNumbers: ' + missingNumbers.slice(0, CAP).join(' ')
        + (truncated ? ` (+${missingNumbers.length - CAP} more in saved original)` : '')
    }
    const missingPaths = [...pathTokens(converted)].filter(p => !body.includes(p))
    if (missingPaths.length > 0) {
      if (!config.appendNumbers) return null
      if (missingPaths.length > CAP) truncated = true
      body += '\nPaths: ' + missingPaths.slice(0, CAP).join(' ')
        + (missingPaths.length > CAP ? ` (+${missingPaths.length - CAP} more in saved original)` : '')
    }
    // `truncated` means the loss is DECLARED (+N more in saved original).
    // The spill below is fail-closed, so a declared loss is always
    // recoverable; an undeclared drop fails open to the original.
    if (!truncated && !numbersPreserved(converted, body)) return null
    if (!/^Result: (OK|FAILED)/m.test(body)) return null
    const spilledTo = spillOriginal(text, { ...config, toolName: meta.toolName })
    // Fail-closed spill: never replace history with a summary whose
    // original was not saved. Dropped lines must exist somewhere.
    if (!spilledTo) return null
    const marker = `[STE-compressed by ste-converter (rules, no model): original ${text.length} chars, ${chunks.length} chunk(s)`
      + `, original saved: ${spilledTo}` + `, ${new Date().toISOString()}]`
    const replacement = marker + '\n' + body
    if (replacement.length >= text.length) return null
    const receipt = { originalChars: text.length, replacementChars: replacement.length, chunks: chunks.length, ms: Date.now() - t0, promptTokens: pTok, completionTokens: cTok, spilledTo, finalState: /Result: FAILED/.test(body) ? 'FAILED' : 'OK' }
    appendAccounting(config, { ts: new Date().toISOString(), channel: 'tool-result', tool: meta.toolName ?? null, ...receipt })
    return { replacement, receipt }
  } catch {
    return null
  }
}

export async function compressText(text, config, signal) {
  const r = await compressTextDetailed(text, config, signal)
  return r ? r.replacement : null
}

export function apply(ctx, rawConfig = {}) {
  const config = { ...DEFAULTS, ...rawConfig }
  if (!config.enabled) return
  ctx.on('tools/post-execute', async (exec, result, next) => {
    const decision = await next()
    try {
      if (decision.kind !== 'accept' || Object.hasOwn(decision, 'value')) return decision
      if (result.isError) return decision
      if (config.skipTools.includes(exec.name)) return decision
      const content = decision.content ?? result.content
      if (!Array.isArray(content) || content.length === 0) return decision
      if (!content.every(block => block.type === 'text')) return decision
      const text = content.map(block => block.text).join('\n')
      if (text.length <= config.thresholdChars) return decision
      const detailed = await compressTextDetailed(text, config, exec.signal, { toolName: exec.name })
      if (detailed === null) return decision
      ctx.logger?.info?.(`ste-compressor: ${exec.name} ${detailed.receipt.originalChars} -> ${detailed.receipt.replacementChars} chars chunks=${detailed.receipt.chunks} ms=${detailed.receipt.ms}`)
      return { kind: 'accept', content: [{ type: 'text', text: detailed.replacement }], ...(decision.additionalContexts ? { additionalContexts: decision.additionalContexts } : {}) }
    } catch (error) {
      ctx.logger?.warn?.(`ste-compressor: ${String(error)}; keeping original result`)
      return decision
    }
  })
  // Vault session notes (blueprint S5): every compaction/summary becomes
  // one sessions/ note. Log-only event; no surface mutation here.
  try {
    ctx.on('session/event', (session, event) => {
      try {
        if (event?.type !== 'compaction/summary') return
        const data = event.data ?? {}
        const summaryText = (data.summary ?? []).map(b => b.type === 'text' ? b.text : '').join('\n')
        const file = writeVaultSessionNote(config, { compactionId: data.compactionId, provider: data.provider, model: data.model, shadowedTokenCount: data.shadowedTokenCount, shadowedSeqs: data.shadowedSeqs, summaryText })
        appendAccounting(config, { ts: new Date().toISOString(), channel: 'compaction', provider: data.provider, model: data.model, shadowedTokenCount: data.shadowedTokenCount, usage: data.usage ?? null, vaultNote: file })
        ctx.logger?.info?.(`ste-compressor: vault session note ${file}`)
      } catch { /* fail-open: vault write never breaks compaction */ }
    })
  } catch { /* sessions service absent in test ctx: tool path still works */ }
}
