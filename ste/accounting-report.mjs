/** STE token accounting report (blueprint S8): reads vault/logs/ste-accounting.jsonl,
 * prints per-channel totals + flat-cost check. Receipt-grade numbers only. */
import { readFileSync, existsSync } from 'node:fs'
const LOG = process.argv[2] ?? '/home/celos/Desktop/hyperpipe-dsh-app/vault/logs/ste-accounting.jsonl'
if (!existsSync(LOG)) { console.log('NO ACCOUNTING LOG YET:', LOG); process.exit(0) }
const rows = readFileSync(LOG, 'utf8').split('\n').filter(Boolean).map(l => { try { return JSON.parse(l) } catch { return null } }).filter(Boolean)
const byChannel = {}
for (const r of rows) {
  const c = r.channel ?? 'unknown'
  byChannel[c] ??= { events: 0, promptTokens: 0, completionTokens: 0, originalChars: 0, replacementChars: 0, shadowedTokenCount: 0, msTotal: 0 }
  const b = byChannel[c]; b.events++
  b.promptTokens += r.promptTokens ?? 0; b.completionTokens += r.completionTokens ?? 0
  b.originalChars += r.originalChars ?? 0; b.replacementChars += r.replacementChars ?? 0
  b.shadowedTokenCount += r.shadowedTokenCount ?? 0; b.msTotal += r.ms ?? 0
}
console.log(`STE accounting: ${rows.length} events from ${LOG}`)
for (const [c, b] of Object.entries(byChannel)) {
  const avgMs = b.events ? Math.round(b.msTotal / b.events) : 0
  console.log(`${c}: events=${b.events} promptTok=${b.promptTokens} completionTok=${b.completionTokens} origChars=${b.originalChars} replChars=${b.replacementChars} shadowedTok=${b.shadowedTokenCount} avgMs=${avgMs}`)
}
const tool = byChannel['tool-result']
if (tool && tool.events) {
  const ratio = tool.originalChars ? (tool.replacementChars / tool.originalChars).toFixed(3) : 'n/a'
  console.log(`tool-result compression ratio (repl/orig chars): ${ratio}`)
}
console.log('Flat-cost check: per-turn tokens stay flat only after restart acceptance (hard stop B); this report is the before/after instrument.')
