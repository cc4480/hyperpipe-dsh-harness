/**
 * Exec-escape rules (audit P1, 2026-12-11) — parrot gateway copy.
 *
 * Self-contained mirror of .mcp-cli-bridge/codemode/exec-escape.mjs: parrot
 * ships without the bridge tree, so the rules live here too. KEEP IN SYNC.
 *
 * The binary catalog grants a command; it does not grant every argument. These
 * flags turn an allowed binary into arbitrary code execution or arbitrary file
 * read/write, so they are refused BEFORE any engagement lookup or spawn.
 */
const EXEC_ESCAPE = [
  {
    bin: 'yt-dlp',
    flags: ['--exec', '--exec-after-download', '--postprocessor-args', '--pp-args'],
  },
  {
    bin: 'sqlmap',
    flags: ['--eval', '--os-cmd', '--os-shell', '--os-pwn', '--os-bof', '--file-write', '--file-read', '--file-dest', '--udt-injection', '--sql-shell'],
  },
  {
    bin: 'nmap',
    flags: ['--interactive'],
    scriptFlags: ['--script', '-sC', '--script-args'],
  },
  {
    bin: 'gh',
    subcommands: ['alias', 'api', 'extension', 'ssh-key', 'gpg'],
  },
  { bin: 'soffice', macroExts: ['.docm', '.xlsm', '.pptm', '.dotm', '.xltm'] },
  { bin: 'convert', delegates: ['|', 'http://', 'https://', 'file://', 'msl:'] },
]

/** Returns a human reason when args carry an exec-escape, otherwise null. */
export function execEscape(name, args) {
  const rule = EXEC_ESCAPE.find((r) => r.bin === String(name || ''))
  if (!rule) return null
  const argv = (Array.isArray(args?.args) ? args.args : []).map(String)
  const bare = argv.map((a) => a.split('=')[0])

  for (const flag of rule.flags || []) {
    if (bare.includes(flag)) return name + ' ' + flag + ' executes arbitrary code'
  }
  for (const flag of rule.scriptFlags || []) {
    const i = bare.indexOf(flag)
    if (i < 0) continue
    const val = String(argv[i + 1] || '')
    if (val.includes('/') || val.endsWith('.nse')) return name + ' ' + flag + ' loads a script from disk (arbitrary Lua)'
  }
  const sub = argv.find((a) => !a.startsWith('-'))
  if (sub && (rule.subcommands || []).includes(sub)) return name + ' ' + sub + ' can run shell commands or spend your token'
  const lc = argv.map((a) => a.toLowerCase())
  if ((rule.macroExts || []).some((e) => lc.some((a) => a.endsWith(e)))) return name + ' on a macro-enabled document runs embedded macros'
  if ((rule.delegates || []).some((d) => argv.some((a) => a.startsWith(d)))) return name + ' with a pipe or URL delegate can invoke external handlers'
  return null
}

