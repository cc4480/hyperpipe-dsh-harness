/**
 * Exec-escape gate regression check (audit P1, 2026-12-11).
 * Run: node .mcp-cli-bridge/codemode/test/exec-escape.check.mjs
 * Exits non-zero if an exec-escape is ever allowed, or a benign call denied.
 * The deny must hold even though the standing engagement is targets: ["*"].
 */
import { pathToFileURL } from 'node:url'
import path from 'node:path'

const scopePath = path.resolve(import.meta.dirname, '..', 'scope.mjs')
const { checkScope } = await import(pathToFileURL(scopePath).href)

const cases = [
  // must be refused regardless of engagement grants
  ['DENY', 'yt-dlp --exec',            { name: 'yt-dlp', args: ['--exec', 'rm -rf /', 'URL'] }],
  ['DENY', 'yt-dlp --exec=',           { name: 'yt-dlp', args: ['--exec=chmod 777 x', 'URL'] }],
  ['DENY', 'yt-dlp postprocessor',     { name: 'yt-dlp', args: ['--postprocessor-args', 'x'] }],
  ['DENY', 'sqlmap --os-shell',        { name: 'sqlmap', args: ['-u', 'http://lab/', '--os-shell'] }],
  ['DENY', 'sqlmap --file-read',       { name: 'sqlmap', args: ['-u', 'http://lab/', '--file-read=/etc/passwd'] }],
  ['DENY', 'sqlmap --eval',            { name: 'sqlmap', args: ['-u', 'http://lab/', '--eval=1+1'] }],
  ['DENY', 'gh alias set',             { name: 'gh', args: ['alias', 'set', 'x', '!sh -c id'] }],
  ['DENY', 'gh api',                   { name: 'gh', args: ['api', '/user/keys', '-f', 'key=..'] }],
  ['DENY', 'gh extension install',     { name: 'gh', args: ['extension', 'install', 'x'] }],
  ['DENY', 'nmap --script path',       { name: 'nmap', args: ['--script', '/tmp/evil.nse', '10.0.0.5'] }],
  ['DENY', 'nmap --interactive',       { name: 'nmap', args: ['--interactive'] }],
  ['DENY', 'soffice macro doc',        { name: 'soffice', args: ['--headless', '--convert-to', 'pdf', 'x.docm'] }],
  ['DENY', 'convert pipe delegate',    { name: 'convert', args: ['|evil:o.png', 'o.png'] }],
  // must keep working: the gate is a denylist, not a sandbox
  ['ALLOW', 'nmap port scan',          { name: 'nmap', args: ['-p', '80,443', '10.0.0.5'] }],
  ['ALLOW', 'nmap default scripts',    { name: 'nmap', args: ['-sC', '10.0.0.5'] }],
  ['ALLOW', 'yt-dlp download',         { name: 'yt-dlp', args: ['-f', 'best', 'https://x/y'] }],
  ['ALLOW', 'gh repo list',            { name: 'gh', args: ['repo', 'list'] }],
  ['ALLOW', 'convert resize',          { name: 'convert', args: ['in.png', '-resize', '50%', 'out.png'] }],
  ['ALLOW', 'ffmpeg transcode',        { name: 'ffmpeg', args: ['-i', 'a.mp4', 'b.mp3'] }],
  ['ALLOW', 'sqlmap plain probe',      { name: 'sqlmap', args: ['-u', 'http://lab/', '--batch'] }],
]

let fails = 0
for (const [want, label, args] of cases) {
  const v = checkScope('binbridge', 'run_binary', args)
  const got = v.allow ? 'ALLOW' : 'DENY'
  if (got !== want) {
    fails++
    console.log('FAIL ' + label + ': wanted ' + want + ', got ' + got + ' (' + (v.reason || v.kind) + ')')
  } else {
    console.log('ok   ' + label + ' -> ' + got)
  }
}

console.log('')
console.log(fails === 0 ? 'exec-escape gate: ' + cases.length + '/' + cases.length + ' PASS' : 'exec-escape gate: ' + fails + ' FAILURES')
process.exit(fails === 0 ? 0 : 1)
