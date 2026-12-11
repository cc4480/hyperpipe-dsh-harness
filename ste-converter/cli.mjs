#!/usr/bin/env node
/** ste-converter CLI. Usage:
 *   echo "text" | node cli.mjs            # REWRITE to STE
 *   node cli.mjs --summarize < log.txt    # Result/Facts/Cause
 *   node cli.mjs --job SUMMARIZE < in.txt
 *   node cli.mjs file.txt
 */
import { readFileSync } from 'node:fs'
import { convert, summarize, runJob } from './converter.mjs'

const args = process.argv.slice(2)
let mode = 'rewrite'
let file = null
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--summarize') mode = 'summarize'
  else if (args[i] === '--job') mode = 'job:' + (args[++i] ?? '')
  else file = args[i]
}
const input = file ? readFileSync(file, 'utf8') : readFileSync(0, 'utf8')
if (mode === 'summarize') console.log(summarize(input))
else if (mode.startsWith('job:')) console.log(runJob(mode.slice(4), input))
else console.log(convert(input))
