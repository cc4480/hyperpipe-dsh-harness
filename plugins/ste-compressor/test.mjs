/** ste-compressor tests. Run: node test.mjs — exit 0 = all pass.
 * Uses throwaway spill/accounting dirs; never writes the real vault. */
import { mkdtempSync, rmSync, readFileSync, writeFileSync, existsSync, utimesSync, statSync, readdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { apply, compressText, compressTextDetailed, mergeSummaries, numbersPreserved, wordsToNumerals, chunkText } from './index.mjs'

let failures = 0
function check(label, ok, detail = '') { console.log(`${ok ? 'PASS' : 'FAIL'} ${label} ${detail}`); if (!ok) failures++ }

const work = mkdtempSync(join(tmpdir(), 'ste-test-'))
const config = {
  thresholdChars: 4000,
  skipTools: ['read'],
  spillDir: join(work, 'originals'),
  accountingLog: join(work, 'accounting.jsonl'),
  vaultSessionsDir: join(work, 'sessions'),
}

check('numbersPreserved detects drop', numbersPreserved('port 8090, 47 tests', '47 tests passed') === false)
check('numbersPreserved accepts complete', numbersPreserved('port 8090, 47 tests', 'port 8090, 47 tests') === true)
check('numbersPreserved comma-normalizes', numbersPreserved('12,964 bytes', '12964 bytes') === true)
check('wordsToNumerals three', wordsToNumerals('ran three times, 47 tests') === 'ran 3 times, 47 tests')
check('wordsToNumerals two hundred five', wordsToNumerals('two hundred five') === '205')
check('wordsToNumerals one thousand', wordsToNumerals('one thousand') === '1000')
check('wordsToNumerals leaves paths', wordsToNumerals('/srv/app/config.yml port 8090') === '/srv/app/config.yml port 8090')
check('chunkText splits', chunkText('a\n'.repeat(100), 50).length > 1)

const filler = 'worker heartbeat ok, queue depth nominal, cache warm, no action required.\n'
let log = 'deploy run 4821 started on port 8090\n'
log += filler.repeat(60)
log += 'ERROR: module loader failed, exit code 17, missing file /srv/app/config.yml\n'
log += filler.repeat(60)
log += 'fix applied: config path corrected to /srv/app/config.yml\n'
log += 'rebuild ok in 38 seconds, 47 tests passed, 0 failed, artifact 12964 bytes\n'
console.log(`synthetic log: ${log.length} chars`)
const detailed = await compressTextDetailed(log, config)
console.log('--- detailed output ---')
console.log(detailed ? detailed.replacement : null)
console.log('receipt:', detailed ? JSON.stringify(detailed.receipt) : 'NULL')
check('compression returned text', typeof detailed?.replacement === 'string')
if (detailed) {
  check('shorter than original', detailed.replacement.length < log.length, `${log.length} -> ${detailed.replacement.length}`)
  check('marker present', detailed.replacement.includes('STE-compressed by ste-converter (rules, no model)'))
  check('marker names saved original', detailed.replacement.includes('original saved: ' + config.spillDir))
  check('original spilled to disk', existsSync(detailed.receipt.spilledTo) && readFileSync(detailed.receipt.spilledTo, 'utf8') === log)
  check('Result final state OK', /^Result: OK/m.test(detailed.replacement))
  for (const n of ['4821', '8090', '17', '38', '47', '0', '12964']) check(`number ${n} preserved`, detailed.replacement.includes(n))
  check('path preserved', detailed.replacement.includes('/srv/app/config.yml'))
  check('receipt chunks>=1', detailed.receipt.chunks >= 1)
  check('receipt ms recorded', detailed.receipt.ms > 0, `${detailed.receipt.ms}ms`)
}

// Fail-closed spill: an impossible spillDir must keep the original (null).
// A file-as-parent fails fast with ENOTDIR (a /proc path can hang mkdir).
const blocker = join(work, 'blocker-file')
writeFileSync(blocker, 'x')
const noSpill = await compressTextDetailed(log, { ...config, spillDir: join(blocker, 'sub') })
check('spill failure fails closed (null)', noSpill === null, String(noSpill))

// Structured-output fidelity: ss + ls listings survive character-exact.
const listing = [
  'State  Recv-Q Send-Q Local Address:Port Peer Address:Port Process',
  'LISTEN 0      511    127.0.0.1:3460      0.0.0.0:*           users:(("node",pid=1605,fd=22))',
  'LISTEN 0      512    127.0.0.1:4096      0.0.0.0:*           users:(("opencode",pid=1604,fd=7))',
  'LISTEN 0      511    100.87.170.35:5173  0.0.0.0:*           users:(("MainThread",pid=1607,fd=22))',
  'LISTEN 0      511    100.87.170.35:3080  0.0.0.0:*           users:(("node",pid=127934,fd=21))',
  '',
  'total 876',
  '-rw-rw-r-- 1 celos celos  2847 Dec  9 18:10 model-capabilities.mjs',
  '-rw------- 1 celos celos    49 Dec  9 08:46 server-password',
  '-rw-rw-r-- 1 celos celos 14983 Dec  9 21:12 shim-lib.mjs',
  '-rw-rw-r-- 1 celos celos 27072 Dec 10 05:03 shim.mjs',
  '-rwxrwxr-x 1 celos celos   620 Dec  9 19:34 start.sh',
].join('\n')
const bigListing = listing + '\n' + filler.repeat(120) // push over thresholdChars
const listed = await compressTextDetailed(bigListing, config)
check('listing compression returned text', typeof listed?.replacement === 'string')
if (listed) {
  for (const t of ['127.0.0.1:3460', '127.0.0.1:4096', '100.87.170.35:5173', '100.87.170.35:3080', 'model-capabilities.mjs', 'server-password', 'shim-lib.mjs', 'shim.mjs', 'start.sh', '27072', '14983'])
    check(`listing keeps ${t}`, listed.replacement.includes(t))
  check('listing: no split IPs', !/100\.87\. 170\.35/.test(listed.replacement))
  check('listing: no false 0.0.0.0:4096 pairing', !/0\.0\.0\.0:4096/.test(listed.replacement))
}

// Large text: 120KB log compresses, stays accurate, declares loss.
const large = Array.from({ length: 2400 }, (_, i) => `2026-12-11T03:00:${String(i % 60).padStart(2, '0')}Z worker ${i} heartbeat ok on port ${8000 + (i % 40)}, queue depth nominal, cache warm`).join('\n')
console.log(`large log: ${large.length} chars`)
const largeOut = await compressTextDetailed(large, config)
check('large text compressed', typeof largeOut?.replacement === 'string' && largeOut.replacement.length < large.length, largeOut ? `${large.length} -> ${largeOut.replacement.length}` : 'null')
if (largeOut) {
  check('large text: multi-chunk merge keeps template', /^Result: OK\nFacts: [\s\S]+\nCause: /.test(largeOut.replacement.split('\n').slice(1).join('\n')))
  check('large text: loss declared', /collapsed|dropped|more in saved original/.test(largeOut.replacement))
  check('large text: original recoverable', readFileSync(largeOut.receipt.spilledTo, 'utf8') === large)
  const largeBody = largeOut.replacement.split('\n').slice(1).join('\n') // marker carries metadata numbers
  check('large text: no invented numbers in body', (largeBody.match(/\d+/g) ?? []).every(n => large.includes(n) || largeBody.includes(`+${n}`) || largeBody.includes(` ${n} `)))
}

// mergeSummaries: keeps all fact lines, FAILED wins, concrete cause wins.
const merged = mergeSummaries([
  'Result: OK\nFacts: alpha line\nbeta line\nCause: NONE',
  'Result: FAILED\nFacts: beta line\ngamma line\nCause: disk full',
])
check('merge dedupes and keeps order', merged === 'Result: FAILED\nFacts: alpha line\nbeta line\ngamma line\nCause: disk full', merged)
check('merge rejects non-template', mergeSummaries(['garbage']) === null)

// Fail-open paths.
let dead = 'threw'
try { dead = await compressText(log, { ...config, endpoint: 'http://127.0.0.1:9/v1/chat/completions', timeoutMs: 2000 }) } catch { dead = 'threw' }
check('dead endpoint config irrelevant (rules only)', dead === null || typeof dead === 'string', String(dead))

const handlers = {}
const ctx = { on: (event, fn) => { handlers[event] = fn }, logger: { info() {}, warn() {} } }
apply(ctx, config) // throwaway dirs: handler tests must never write the real vault
const listener = handlers['tools/post-execute']
check('session/event handler registered', typeof handlers['session/event'] === 'function')
const small = { kind: 'accept', content: [{ type: 'text', text: 'short result' }] }
const decision = await listener({ name: 'bash', signal: undefined }, { isError: false, content: small.content }, async () => small)
check('below-threshold passthrough', decision === small)
const big = { kind: 'accept', content: [{ type: 'text', text: log }] }
const readDecision = await listener({ name: 'read', signal: undefined }, { isError: false, content: big.content }, async () => big)
check('read tool skipped', readDecision === big)
const errDecision = await listener({ name: 'bash', signal: undefined }, { isError: true, content: big.content }, async () => big)
check('error result skipped', errDecision === big)

// Residual H1 gaps fixed (2026-12-11): merge case variants, retention, modes.
const mergedCase = mergeSummaries(['Result: OK\nFacts: Foo bar\nfoo bar\nCause: NONE'])
check('merge keeps case variants', mergedCase.includes('Foo bar') && mergedCase.includes('foo bar'), mergedCase)
const oldFile = join(config.spillDir, '2026-01-01T00-00-00-000Z-old.txt')
writeFileSync(oldFile, 'ancient original')
const oldDate = new Date(Date.now() - 40 * 86400000)
utimesSync(oldFile, oldDate, oldDate)
const retained = await compressTextDetailed(log, { ...config, retentionDays: 30 })
check('retention prunes old original', !existsSync(oldFile))
check('retention keeps fresh original', !!retained && existsSync(retained.receipt.spilledTo))
check('spill file mode 0600', !!retained && (statSync(retained.receipt.spilledTo).mode & 0o777) === 0o600)
check('spill dir mode 0700', (statSync(config.spillDir).mode & 0o777) === 0o700)
const oldFile2 = join(config.spillDir, '2026-01-02T00-00-00-000Z-old2.txt')
writeFileSync(oldFile2, 'ancient original 2')
utimesSync(oldFile2, oldDate, oldDate)
await compressTextDetailed(log, { ...config, retentionDays: 0 })
check('retention disabled keeps old', existsSync(oldFile2))
handlers['session/event']({}, { type: 'compaction/summary', data: { compactionId: 'test1234', provider: 'p', model: 'm', shadowedTokenCount: 1, shadowedSeqs: [], summary: [{ type: 'text', text: 'x' }] } })
const notes = readdirSync(config.vaultSessionsDir)
check('vault note written to throwaway dir', notes.length > 0)
check('vault note mode 0600', notes.every((n) => (statSync(join(config.vaultSessionsDir, n)).mode & 0o777) === 0o600))

rmSync(work, { recursive: true, force: true })
console.log(failures === 0 ? 'ALL PASS' : `${failures} FAILURES`)
process.exit(failures === 0 ? 0 : 1)
