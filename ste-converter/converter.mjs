/**
 * ste-converter: deterministic English -> STE (ASD-STE100-style rules).
 * NO model. Rules only. Same input always gives same output.
 * Idempotent by design: convert(convert(x)) === convert(x).
 * Double-compress cannot degenerate — there is nothing to loop.
 *
 * Accuracy contract (v3, 2026-12-11):
 * - Structured lines (listings, tables, code, key:value, log rows, stack
 *   traces) pass through VERBATIM. They are never sentence-split,
 *   capitalized, substituted, or reordered.
 * - IPs, versions, file names, dotted/hyphenated/underscored/camelCase
 *   identifiers, scoped package names, paths, URLs, hashes, IDs, numbers,
 *   money, and emails are protected spans: restored character-exact.
 * - Prose rewriting (filler strip, approved synonyms, passive->active,
 *   <=20-word sentences, number words -> numerals) applies to prose only.
 * - summarize() preserves line boundaries in Facts, dedupes structured
 *   lines only when byte-identical, collapses near-identical prose lines
 *   with a declared count, and declares every dropped line. Nothing is
 *   lost silently: the caller spills the original before replacing.
 */
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const TABLE = JSON.parse(readFileSync(join(here, 'substitutions.json'), 'utf8'))
const PHRASES = Object.entries(TABLE.phrases).sort((a, b) => b[0].length - a[0].length)
const WORDS = TABLE.words

const NUMBER_WORDS = { zero:0, one:1, two:2, three:3, four:4, five:5, six:6, seven:7, eight:8, nine:9, ten:10, eleven:11, twelve:12, thirteen:13, fourteen:14, fifteen:15, sixteen:16, seventeen:17, eighteen:18, nineteen:19, twenty:20, thirty:30, forty:40, fifty:50, sixty:60, seventy:70, eighty:80, ninety:90, hundred:100, thousand:1000 }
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

// ---------- verbatim protection ----------
// Order matters: longer/more specific spans first so an IP is never eaten
// piecewise by the number rule, and a file name is never eaten by the
// dotted-identifier rule.
const PROTECT_RE = new RegExp([
  '```[\\s\\S]*?```',                       // fenced code
  '`[^`\\n]+`',                             // inline code
  // A sentence-terminating period is punctuation, not part of the span. Keep
  // it out so convertSentence does not append a second one (bundle.js.. bug).
  'https?://[^\\s)]*[^\\s).!?]',             // URLs
  '(?:~|\\.{1,2})?/[\\w.\\-~/]*[\\w\\-~/]',   // unix paths
  '[A-Za-z]:\\\\[^\\s]*[^\\s.!?]',           // windows paths
  '\\b\\d{1,3}(?:\\.\\d{1,3}){3}(?::\\d{1,5})?\\b', // IPv4, optional :port
  '(?:[0-9a-fA-F]{0,4}:){2,}[0-9a-fA-F]{0,4}(?:%[A-Za-z0-9]+)?(?::\\d{1,5})?', // IPv6 (incl. ::1), optional %iface/:port
  '\\bv?\\d+\\.\\d+(?:\\.\\d+)+(?:[-+][\\w.]+)?\\b', // version strings (0.2.3-alpha.3)
  '\\b[0-9a-fA-F]{16,}\\b',                 // hashes / long hex IDs
  '\\b[0-9a-f]{7,40}\\b',                   // short git SHAs
  '\\b[\\w.\\-]+@[\\w.\\-]+\\.[a-z]{2,}\\b', // emails
  '\\$[\\d,]+(?:\\.\\d+)?',                  // money
  '@[\\w\\-]+/[\\w\\-]+',                    // scoped package names
  '\\b[a-z][a-z0-9]*(?::[a-z][a-z0-9]*)+\\b', // node:test-style specifiers
  '\\b[A-Za-z0-9_][A-Za-z0-9_.\\-]*\\.[A-Za-z][A-Za-z0-9]{0,9}\\b', // file names / dotted identifiers
  '\\b[A-Za-z][A-Za-z0-9]*(?:[-_][A-Za-z0-9]+)+\\b', // hyphen/underscore IDs (INV-1043, opencode-shim, OPENCODE_PASSWORD)
  '\\b[a-z][a-z0-9]*[A-Z][A-Za-z0-9]*\\b',   // camelCase identifiers
  '\\b\\d[\\d,]*(?:\\.\\d+)?%?\\b',          // numbers
].join('|'), 'g')

function protect(text) {
  const spans = []
  const out = text.replace(PROTECT_RE, (m) => {
    spans.push(m)
    return `\u0001${spans.length - 1}\u0002`
  })
  return { out, spans }
}
function restore(text, spans) {
  return text.replace(/\u0001(\d+)\u0002/g, (_, i) => spans[Number(i)])
}

// ---------- structured-line detection ----------
// A structured line carries machine-readable facts (a listing row, a table
// row, code, a key:value pair, a log row). Rewriting it corrupts facts, so
// it passes through verbatim in both convert() and summarize().
const STRUCTURED_RES = [
  /^[-dlcbps][rwxsStT-]{9}[@.]?\s/,          // ls -l permission rows
  /^(total|du)\s/,
  /\b(LISTEN|ESTAB|ESTABLISHED|SYN-SENT|SYN-RECV|FIN-WAIT|CLOSE-WAIT|LAST-ACK|TIME-WAIT|UNCONN)\b/, // ss/netstat
  /^(tcp|udp|tcp6|udp6|raw|raw6)\b/,
  /\bpid=\d+/,                              // ss process column
  /^[MADRCU?!]{1,2}\s+\S/,                  // git status --short
  /^(diff --git|index [0-9a-f]{7,}|---\s|\+\+\+\s|@@\s)/,
  /^(commit [0-9a-f]{7,}|Author:|Date:|Merge:)/,
  /^[\w.\-\/]+:\d+(:\d+)?:/,                // grep -n / compiler file:line:
  /^\s*\d+\t/,                              // numbered lines
  /^[A-Za-z_][A-Za-z0-9_]*=/,               // env/ini assignments
  /^\s*[{\[]/, /^\s*[}\]],?\s*$/,           // JSON rows
  /[{};]\s*$/,                              // code rows
  /^\s*(import|export|const|let|var|function|class|if|for|while|return|await|async|def|from|package|interface|type)\b/,
  /^\|.*\|\s*$/,                            // markdown tables
  /^#{1,6}\s/,                              // headings
  /^===.*===\s*$/,                          // section headers
  /^\[?\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}/,   // timestamped log rows
  /^[A-Za-z][\w .\-]{0,40}:\s/,             // key: value rows
  /^\s*(at\s+[\w.$/<>]+:\d+|File ".*", line \d+)/, // stack traces
  /^[-*+]\s/, /^\d+[.)]\s/,                 // list items
  /^\S+\s+\d+\s+\d+\.\d+\s+\d+\.\d+\s+\d+\s+\d+\s+\S+\s+\S+\s+\S+\s+\d+:\d+/, // ps aux rows
  /\S {2,}\S.*\S {2,}\S.*\S {2,}\S/,        // columnar rows (3+ wide gaps)
]
export function isStructured(line) {
  if (STRUCTURED_RES.some((re) => re.test(line))) return true
  // Technical-header / token-density bias: a line whose tokens are mostly
  // identifiers, numbers, or hyphenated/colon labels (e.g. the ss/netstat
  // header "State Recv-Q Send-Q Local Address:Port ...") is data, not
  // prose. False positives only cost compression (verbatim is never
  // corruption); false negatives corrupt facts, so bias to structured.
  const tokens = line.split(/\s+/).filter(Boolean)
  if (tokens.length >= 4) {
    const technical = tokens.filter((t) => /[:=\-]|\d|[a-z][A-Z]/.test(t)).length
    if (technical >= 3 && technical / tokens.length >= 0.4) return true
  }
  return false
}

// ---------- transforms (prose only) ----------
function substitute(text) {
  let t = text
  for (const [from, to] of PHRASES) {
    t = t.replace(new RegExp(`\\b${from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi'), (m) =>
      m[0] === m[0].toUpperCase() && to ? to[0].toUpperCase() + to.slice(1) : to)
  }
  t = t.replace(/[A-Za-z']+/g, (w) => {
    const lower = w.toLowerCase()
    if (!(lower in WORDS)) return w
    const to = WORDS[lower]
    if (!to) return ''
    return w[0] === w[0].toUpperCase() && w.length > 1 && w[1] !== w[1].toUpperCase()
      ? to[0].toUpperCase() + to.slice(1) : to
  })
  return t
}

// Safe passive -> active: "<subject> was/were/is/are <verb-ed> by <agent>"
// Only when agent is a short noun phrase (<=4 words) and verb is in the
// known map. Otherwise leave text as-is.
const PASSIVE_VERBS = { created:'made', deleted:'removed', updated:'changed', fixed:'fixed', added:'added', removed:'removed', changed:'changed', written:'wrote', built:'built', sent:'sent', read:'read', set:'set', run:'ran', started:'started', stopped:'stopped', blocked:'blocked', approved:'approved', denied:'denied', checked:'checked', verified:'checked', generated:'made', produced:'made', installed:'installed', configured:'set', tested:'tested', reported:'reported', found:'found', caused:'caused', triggered:'started', killed:'killed', restarted:'restarted', saved:'saved', loaded:'loaded', opened:'opened', closed:'closed', moved:'moved', copied:'copied', replaced:'replaced', renamed:'renamed' }
function passiveToActive(sentence) {
  const re = /^(.+?)\s+(?:was|were|is|are)\s+([a-z]+)\s+by\s+(.+)$/i
  const m = sentence.match(re)
  if (!m) return sentence
  const [, subject, verb, agent] = m
  const active = PASSIVE_VERBS[verb.toLowerCase()]
  if (!active) return sentence
  if (agent.trim().split(/\s+/).length > 4) return sentence
  if (subject.trim().split(/\s+/).length > 6) return sentence
  const a = agent.trim()
  const s = subject.trim()
  return `${a[0].toUpperCase() + a.slice(1)} ${active} ${s[0].toLowerCase() + s.slice(1)}`
}

function splitSentences(text) {
  // Protected spans hide their dots, so splitting is safe for IPs, file
  // names, and identifiers. Process per line, split on sentence ends.
  return text.split('\n').flatMap((line) => {
    const trimmed = line.trim()
    if (!trimmed) return ['']
    if (/^([-*+]|\d+[.)])\s/.test(trimmed)) return [trimmed] // list item: one unit
    const parts = trimmed.match(/[^.!?]+[.!?]+|[^.!?]+$/g) ?? [trimmed]
    return parts.map((p) => p.trim()).filter(Boolean)
  })
}

function capWords(sentence, max = 20) {
  const clean = sentence.replace(/[.!?]+$/, '').trim()
  const words = clean.split(/\s+/).filter(Boolean)
  if (words.length <= max) return [clean]
  // Split at conjunctions / commas / semicolons nearest the middle, recurse.
  const joined = clean
  const splitPoints = []
  const re = /[,;]\s+|\s+(?:and|but|or|because|so|then|which|while|when)\s+/gi
  let m
  while ((m = re.exec(joined)) !== null) splitPoints.push({ i: m.index, len: m[0].length, word: m[0] })
  if (splitPoints.length) {
    const mid = joined.length / 2
    const best = splitPoints.reduce((a, b) => Math.abs(b.i - mid) < Math.abs(a.i - mid) ? b : a)
    const left = joined.slice(0, best.i).trim()
    let right = joined.slice(best.i + best.len).trim()
    if (/because/i.test(best.word)) right = 'This is because ' + right
    if (left && right) return [...capWords(left, max), ...capWords(right, max)]
  }
  // Hard chunk at max words.
  const out = []
  for (let i = 0; i < words.length; i += max) out.push(words.slice(i, i + max).join(' '))
  return out
}

function convertSentence(sentence) {
  let s = sentence.trim()
  if (!s) return []
  const listPrefix = s.match(/^([-*+]|\d+[.)])\s+/)
  const prefix = listPrefix ? listPrefix[1] + ' ' : ''
  if (listPrefix) s = s.slice(listPrefix[0].length)
  s = s.replace(/[.!?]+$/, '')
  s = substitute(s)
  s = s.replace(/\s+/g, ' ').replace(/\s+([,;:])/g, '$1').replace(/^[,;:]\s*/, '').trim()
  if (!s) return []
  s = passiveToActive(s)
  return capWords(s).map((part, i) => {
    let p = part.replace(/\s+/g, ' ').trim()
    if (!p) return ''
    // A leading protected span (\u0001) is case-insensitive here: the
    // restored path/identifier keeps its exact original case.
    p = p[0].toUpperCase() + p.slice(1)
    return (i === 0 ? prefix : '') + p + '.'
  }).filter(Boolean)
}

function convertProse(text) {
  const { out, spans } = protect(text)
  const normalized = wordsToNumerals(out)
  const lines = []
  for (const unit of splitSentences(normalized)) {
    if (unit === '') { lines.push(''); continue }
    // Protected-only unit (code block etc.): pass through exact.
    if (/^[\u0001\d\u0002\s]+$/.test(unit)) { lines.push(unit.trim()); continue }
    lines.push(...convertSentence(unit))
  }
  return restore(lines.join('\n').replace(/\n{3,}/g, '\n\n').trim(), spans)
}

/** Convert English text to STE. Deterministic, idempotent. Structured
 * lines (listings, code, tables, key:value rows) pass through verbatim;
 * prose is rewritten with protected spans restored character-exact. */
export function convert(text) {
  if (!text || !text.trim()) return ''
  const outLines = []
  let proseBuf = []
  let inFence = false
  const flush = () => {
    if (proseBuf.length) { outLines.push(convertProse(proseBuf.join('\n'))); proseBuf = [] }
  }
  for (const line of text.split('\n')) {
    const trimmed = line.trim()
    if (/^```/.test(trimmed)) { flush(); outLines.push(line); inFence = !inFence; continue }
    if (inFence || (trimmed && isStructured(trimmed))) { flush(); outLines.push(line); continue }
    proseBuf.push(line)
  }
  flush()
  return outLines.join('\n').replace(/\n{3,}/g, '\n\n').trim()
}

// ---------- SUMMARIZE mode (tool-result compression) ----------
const FAIL_RE = /\b(error|failed|failure|exception|traceback|denied|blocked|refused|timeout|timed out|not found|exit code [1-9]|exit [1-9]|FAILED|ERROR|FATAL)\b/
const OK_RE = /\b(passed|success|succeeded|complete|completed|done|ok|OK|PASS|valid|healthy|running)\b/
const CAUSE_RE = /\b(because|due to|caused by|root cause|reason:|error:|failed because)\b/i
const SUMMARY_RE = /^Result: (OK|FAILED)\nFacts: [\s\S]+\nCause: [^\n]+$/

/** Deterministic Result/Facts/Cause summary of a tool result or log.
 * Facts keep line boundaries. Structured lines stay verbatim and are
 * deduped only when byte-identical; near-identical prose lines collapse
 * with a declared count. Every dropped line is declared, never silent.
 * @param text - raw tool output
 * @param options.maxFacts - cap on forced failure lines (default 24)
 * @param options.maxChars - soft char budget for selected facts (default 6000)
 * @returns the Result/Facts/Cause block (multiline Facts) */
export function summarize(text, { maxFacts = 24, maxChars = 6000 } = {}) {
  // Already a summary: return it exact. Double-compress is a no-op,
  // never a degeneration. This is the failure the helper had.
  const trimmed = text.trim()
  if (SUMMARY_RE.test(trimmed)) return trimmed
  const pairs = text.split('\n').map((raw) => ({ raw, t: raw.trim() })).filter((p) => p.t)
  const lines = pairs.map((p) => p.t)
  if (!lines.length) return 'Result: OK\nFacts: NONE\nCause: NONE'
  // Fence state: fence markers and fenced code are verbatim, never prose.
  const fenced = []
  let inFence = false
  for (const p of pairs) {
    if (/^```/.test(p.t)) { fenced.push(true); inFence = !inFence; continue }
    fenced.push(inFence)
  }
  const tail = lines.slice(-15).join('\n')
  const failed = FAIL_RE.test(tail) && !/\b(all .*passed|0 failed|no errors?)\b/i.test(tail)
  const result = failed ? 'FAILED' : 'OK'

  const scored = lines.map((line, i) => {
    let score = 0
    if (FAIL_RE.test(line)) score += 5
    if (OK_RE.test(line)) score += 3
    if (/\d/.test(line)) score += 2
    if (/(\/|https?:\/\/)/.test(line)) score += 2
    if (i === 0 || i === lines.length - 1) score += 2
    if (line.length > 200) score -= 2
    return { line, i, score }
  })
  const forced = new Set([0, lines.length - 1])
  let failBudget = maxFacts
  for (const s of scored) {
    if (FAIL_RE.test(s.line) && failBudget > 0) { forced.add(s.i); failBudget-- }
  }

  const facts = []
  const seenFacts = new Set()
  const seenStructured = new Set()
  const proseShapes = new Set()
  let chars = 0, dropped = 0, collapsed = 0
  const push = (piece) => {
    const key = piece // exact-byte: case variants are distinct facts, never silently merged
    if (!piece || seenFacts.has(key)) return
    seenFacts.add(key)
    facts.push(piece)
    chars += piece.length + 1
  }
  for (const s of scored) {
    const isForced = forced.has(s.i)
    let candidate
    if (fenced[s.i] || isStructured(s.line)) {
      const raw = pairs[s.i].raw
      if (seenStructured.has(raw)) continue // byte-identical: no information lost
      seenStructured.add(raw)
      candidate = raw
    } else {
      const shape = s.line.replace(/\d+/g, '#')
      if (proseShapes.has(shape)) { collapsed++; continue }
      proseShapes.add(shape)
      if (!isForced && s.score < 3) { dropped++; continue }
      candidate = convert(s.line)
    }
    if (!isForced && chars + candidate.length + 1 > maxChars) { dropped++; continue }
    for (const piece of candidate.split('\n')) push(piece)
  }
  if (collapsed > 0) push(`(+${collapsed} near-identical lines collapsed; full text in saved original)`)
  if (dropped > 0) push(`(+${dropped} lines dropped; full text in saved original)`)
  if (!facts.length) push(convert(lines[lines.length - 1]))

  let cause = 'NONE'
  if (failed) {
    let ci = -1
    for (let i = lines.length - 1; i >= 0; i--) if (CAUSE_RE.test(lines[i])) { ci = i; break }
    if (ci < 0) for (let i = lines.length - 1; i >= 0; i--) if (FAIL_RE.test(lines[i])) { ci = i; break }
    cause = ci >= 0
      ? ((fenced[ci] || isStructured(lines[ci])) ? pairs[ci].raw : convert(lines[ci])).replace(/\.$/, '')
      : 'UNKNOWN'
  }
  return `Result: ${result}\nFacts: ${facts.join('\n')}\nCause: ${cause}`
}

/** Job-tag interface, same 6 jobs the helper had. Deterministic subset:
 * SUMMARIZE / REWRITE / COMPRESS are real; QUERY/PICK/DRAFT need judgment
 * a rules engine does not have — they return NONE, honestly. */
export function runJob(job, body) {
  switch (job) {
    case 'SUMMARIZE': return summarize(body)
    case 'REWRITE': return convert(body)
    case 'COMPRESS': {
      const facts = summarize(body, { maxFacts: 12 })
      return facts.replace(/^Result:.*\n/, 'Decisions: NONE\n').replace(/\nCause:.*$/, '\nWarnings: NONE\nOpen tasks:\nNONE')
    }
    default: return 'NONE'
  }
}
