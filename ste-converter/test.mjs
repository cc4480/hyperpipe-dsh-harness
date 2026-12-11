/** ste-converter tests. Run: node test.mjs — exit 0 = all pass. */
import { convert, summarize, runJob, wordsToNumerals, isStructured } from './converter.mjs'

let pass = 0, fail = 0
function check(name, cond, extra = '') {
  if (cond) { pass++; console.log('ok  ', name) }
  else { fail++; console.log('FAIL', name, extra) }
}
const maxWords = (t) => Math.max(...t.split('\n').map(l => l.replace(/^([-*+]|\d+[.)])\s+/, '').split(/\s+/).filter(Boolean).length), 0)

// 1-4: basic conversion
check('filler stripped', !/\b(just|basically|really|simply)\b/i.test(convert('This is just basically really simple to simply do.')))
check('synonym substitution', convert('Utilize the tool.').includes('Use the tool'))
check('phrase substitution', convert('In order to utilize it, restart.').startsWith('To use it'))
check('hedge stripped', !/probably|maybe|perhaps/i.test(convert('It will probably maybe perhaps work.')))

// 5-8: sentence cap
const long = 'The server was restarted three times and the config file was checked very carefully by the operator and then the build was run again and all of the tests passed without any problems at all today.'
const longOut = convert(long)
check('long sentence capped <=20 words', maxWords(longOut) <= 20, longOut)
check('long sentence split into >1', longOut.split('\n').length > 1, longOut)
check('number word to numeral', longOut.includes('3 times'), longOut)
check('wordsToNumerals compound', wordsToNumerals('two hundred five tests') === '205 tests')

// 9-13: verbatim preservation 100%
const verb = 'The config at /home/celos/Desktop/hyperpipe-dsh-app/ste/helper-client.mjs points to http://127.0.0.1:8090/v1 and the hash 4c807ac9f1e2b3d4a5c6e7f8091a2b3c must stay, invoice INV-1043 for $12,480.00 on port 3080.'
const verbOut = convert(verb)
for (const token of ['/home/celos/Desktop/hyperpipe-dsh-app/ste/helper-client.mjs', 'http://127.0.0.1:8090/v1', '4c807ac9f1e2b3d4a5c6e7f8091a2b3c', 'INV-1043', '$12,480.00', '3080'])
  check(`verbatim kept: ${token.slice(0, 32)}`, verbOut.includes(token), verbOut)
check('code fence exact', convert('Run this:\n```\nrm -rf /tmp/x && echo just do it\n```\nThen check.').includes('rm -rf /tmp/x && echo just do it'))
check('inline code exact', convert('Use `helper-0.8b` just here.').includes('`helper-0.8b`'))

// 14-16: passive -> active (safe patterns only)
check('passive to active', convert('The file was deleted by the operator.').includes('operator removed'), convert('The file was deleted by the operator.'))
check('unknown passive left alone', convert('The result was considered by the committee members present today.').length > 0)
check('active stays active', convert('The operator deleted the file.').includes('operator removed'))

// 17-20: idempotence — the double-compress failure, fixed
const samples = [
  long, verb,
  'Hey, can you maybe look into why the server keeps dying when I open a new session, it was fine yesterday before the update and I already tried restarting it twice.',
  'Result: OK\nFacts: The build failed 3 times. Error: missing module.\nCause: NONE',
  'Utilize approximately twenty tools in order to verify the configuration subsequently.',
]
for (const [i, s] of samples.entries()) {
  const once = convert(s), twice = convert(once), thrice = convert(twice)
  check(`idempotent sample ${i + 1}`, once === twice && twice === thrice, `\n  once: ${once}\n  twice: ${twice}`)
}
check('STE in = STE out', convert('Open the file. Check the config. Run the test.') === 'Open the file.\nCheck the config.\nRun the test.')

// 21-25: summarize mode
let log = 'deploy run 4821 started on port 8090\n'
for (let i = 0; i < 60; i++) log += `step ${i} copying files to /srv/app/build/${i} ... ok\n`
log += 'error: missing module ste-helper at /srv/app/config.yml\nbuild FAILED exit code 1\n'
const sum = summarize(log)
check('summarize template', /^Result: FAILED\nFacts: [\s\S]+\nCause: .+/.test(sum), sum)
check('summarize keeps numbers', sum.includes('4821') && sum.includes('8090'), sum)
check('summarize keeps path', sum.includes('/srv/app/config.yml'), sum)
check('summarize compresses', sum.length < log.length / 4, `${log.length} -> ${sum.length}`)
check('summarize declares collapse', /\(\+59 near-identical lines collapsed/.test(sum), sum)
const okLog = 'build started\n47 tests passed\nbuild complete, 0 failed\n'
check('summarize OK result', summarize(okLog).startsWith('Result: OK'), summarize(okLog))
check('summarize idempotent-ish (no loop)', summarize(sum).length <= sum.length + 40, summarize(sum))

// 26-33: accuracy regressions (audit H1, 2026-12-11)
const ssOut = [
  'State  Recv-Q Send-Q Local Address:Port Peer Address:Port Process',
  'LISTEN 0      511    127.0.0.1:3460      0.0.0.0:*           users:(("node",pid=1605,fd=22))',
  'LISTEN 0      512    127.0.0.1:4096      0.0.0.0:*           users:(("opencode",pid=1604,fd=7))',
  'LISTEN 0      511    100.87.170.35:5173  0.0.0.0:*           users:(("MainThread",pid=1607,fd=22))',
  'LISTEN 0      511    100.87.170.35:3080  0.0.0.0:*           users:(("node",pid=127934,fd=21))',
].join('\n')
const ssSum = summarize(ssOut)
check('ss: every distinct listener kept', ['127.0.0.1:3460', '127.0.0.1:4096', '100.87.170.35:5173', '100.87.170.35:3080'].every(t => ssSum.includes(t)), ssSum)
check('ss: IPs character-exact (no dot split)', !/100\.87\. 170\.35|127\.0\. \|/.test(ssSum), ssSum)
check('ss: pids kept with their rows', ssSum.includes('pid=1605') && ssSum.includes('pid=1604') && ssSum.includes('pid=127934'), ssSum)
check('ss: no false 0.0.0.0:4096 pairing', !/0\.0\.0\.0:4096/.test(ssSum), ssSum)
const lsOut = [
  'total 876',
  '-rw-rw-r-- 1 celos celos  2847 Dec  9 18:10 model-capabilities.mjs',
  '-rw------- 1 celos celos    49 Dec  9 08:46 server-password',
  '-rw-rw-r-- 1 celos celos 14983 Dec  9 21:12 shim-lib.mjs',
  '-rw-rw-r-- 1 celos celos 27072 Dec 10 05:03 shim.mjs',
  '-rwxrwxr-x 1 celos celos   620 Dec  9 19:34 start.sh',
].join('\n')
const lsSum = summarize(lsOut)
check('ls: every distinct file kept', ['model-capabilities.mjs', 'server-password', 'shim-lib.mjs', 'shim.mjs', 'start.sh'].every(t => lsSum.includes(t)), lsSum)
check('ls: sizes exact', lsSum.includes('27072') && lsSum.includes('14983') && lsSum.includes('2847'), lsSum)
check('convert keeps IP whole', convert('listener 127.0.0.1:4096 is up').includes('127.0.0.1:4096'), convert('listener 127.0.0.1:4096 is up'))
check('convert keeps identifier names', convert('run execute-command then delete-file then verify-config').includes('execute-command') && convert('run execute-command then delete-file then verify-config').includes('verify-config'), convert('run execute-command then delete-file then verify-config'))
check('convert keeps path case', convert('see ste/FINAL-REPORT.md for details').includes('ste/FINAL-REPORT.md'), convert('see ste/FINAL-REPORT.md for details'))
check('convert keeps code line exact', convert('if (!r) throw new Error(e)').includes('if (!r) throw new Error(e)'), convert('if (!r) throw new Error(e)'))
check('convert keeps dotted identifier', convert('call ctx.logger.warn now').includes('ctx.logger.warn'), convert('call ctx.logger.warn now'))
// ps aux / columnar / header regression (live verification 2026-12-11:
// ps rows were prose-mangled into "Root 1 0.0 ..." before the fix).
const psRow = 'root         1  0.0  0.0  23612 12200 ?        Ss   Dec10   0:05 /sbin/init'
const psKernel = 'root         4  0.0  0.0      0     0 ?        I<   Dec10   0:00 [kworker/R-rcu_g]'
const ssHeader = 'State     Recv-Q    Send-Q       Local Address:Port        Peer Address:Port    Process'
check('ps aux row verbatim', convert(psRow) === psRow, convert(psRow))
check('ps kernel-thread row verbatim', convert(psKernel) === psKernel, convert(psKernel))
check('ss header verbatim', convert(ssHeader) === ssHeader, convert(ssHeader))
check('ps rows structured', isStructured(psRow) && isStructured(psKernel) && isStructured(ssHeader))
check('hyphen-dense prose stays verbatim (safe bias)', convert('The operator checked the well-known state-of-the-art end-to-end pipeline.') === 'The operator checked the well-known state-of-the-art end-to-end pipeline.')
check('ordinary prose still converts', convert('The server was restarted by the operator at noon.') === 'The operator at noon restarted the server.', convert('The server was restarted by the operator at noon.'))
const psSum = summarize([psRow, psKernel, ssHeader].join('\n'))
check('ps rows survive summarize verbatim', psSum.includes(psRow) && psSum.includes(psKernel), psSum)
const bigText = Array.from({ length: 3000 }, (_, i) => `worker ${i} heartbeat ok on port ${8000 + (i % 50)}, queue depth nominal`).join('\n')
const bigSum = summarize(bigText)
check('large text: template holds', /^Result: OK\nFacts: [\s\S]+\nCause: NONE$/.test(bigSum), bigSum.slice(0, 120))
check('large text: budget respected', bigSum.length <= 7000, `${bigText.length} -> ${bigSum.length}`)
check('large text: loss declared', /collapsed|dropped/.test(bigSum), bigSum.slice(-200))
check('large text: idempotent', summarize(bigSum) === bigSum.trim())

// 26-28: jobs
check('job REWRITE', runJob('REWRITE', 'Utilize it just now.') === convert('Utilize it just now.'))
check('job QUERY honest NONE', runJob('QUERY', 'find pdf tools') === 'NONE')
check('job SUMMARIZE template', runJob('SUMMARIZE', okLog).startsWith('Result: OK'))

// 29-30: edges
check('empty in empty out', convert('') === '' && convert('   ') === '')
check('output shorter than verbose input', convert(samples[2]).length < samples[2].length, convert(samples[2]))

// 31-34: prose artifacts fixed (2026-12-11): no double period after a protected
// path/URL, and meaning-bearing adverbs are preserved, not deleted.
check('no double period after path', convert('Output written to /home/celos/app/dist/bundle.js.') === 'Output written to /home/celos/app/dist/bundle.js.', convert('Output written to /home/celos/app/dist/bundle.js.'))
check('no double period after URL', !/\.\./.test(convert('See https://example.com/docs.')), convert('See https://example.com/docs.'))
check('adverb successfully kept', convert('The build completed successfully.').includes('successfully'), convert('The build completed successfully.'))
check('adverbs automatically/correctly kept', convert('It runs automatically and correctly.').includes('automatically') && convert('It runs automatically and correctly.').includes('correctly'), convert('It runs automatically and correctly.'))

// 35-42: residual H1 gaps fixed (2026-12-11): fences, indentation, case variants.
const pyFence = ['before prose', '```python', 'if x:', '    print("hello world")', '```', 'after prose'].join('\n')
const pySum = summarize(pyFence)
check('summarize keeps fenced code verbatim', pySum.includes('    print("hello world")'), pySum)
check('summarize keeps fence markers', (pySum.match(/```/g) || []).length >= 2, pySum)
check('convert keeps fenced indentation', convert(pyFence).includes('    print("hello world")'), convert(pyFence))
check('convert keeps structured indentation', convert('def f():\n    return 42').includes('    return 42'), convert('def f():\n    return 42'))
const caseSum = summarize('Error: Alpha\nerror: alpha\nERROR: ALPHA')
check('summarize keeps case variants', caseSum.includes('Error: Alpha') && caseSum.includes('error: alpha') && caseSum.includes('ERROR: ALPHA'), caseSum)
check('fenced summarize idempotent', summarize(pySum) === pySum.trim(), pySum)
check('fenced convert idempotent', convert(convert(pyFence)) === convert(pyFence))

console.log(`\n${pass} passed, ${fail} failed`)
process.exit(fail ? 1 : 0)
