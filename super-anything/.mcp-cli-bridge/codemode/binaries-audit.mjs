import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'

const cwd = '/home/celos/.deepai-code/scratch/2026-11-29-ok-i-want-to-clone-b050f7b3/.mcp-cli-bridge/codemode'
const c = new Client({ name: 'p', version: '1' }, { capabilities: {} })
await c.connect(new StdioClientTransport({
  command: process.execPath,
  args: ['server.js'],
  cwd,
  env: { ...process.env, CODEMODE_CONFIG: cwd + '/upstreams.json', CODEMODE_CATALOG: '/tmp/catalog-java.json' },
}))

const code = `
const probes = [
  ['jadx', ['--version']], ['nuclei', ['-version']], ['ffprobe', ['-version']],
  ['ffmpeg', ['-version']], ['yt-dlp', ['--version']], ['soffice', ['--version']],
  ['convert', ['-version']], ['jq', ['--version']], ['zstd', ['--version']],
  ['nmap', ['--version']], ['sqlmap', ['--version']], ['nikto', ['-Version']],
  ['gobuster', ['version']], ['ffuf', ['-V']], ['whatweb', ['--version']], ['gh', ['--version']],
];
const out = [];
for (const [name, args] of probes) {
  try {
    const r = await codemode.call('binbridge.run_binary', { name, args, timeoutMs: 20000 });
    const first = String((r.stdout || r.stderr || '')).split('\\n')[0].slice(0, 60);
    out.push({ name, exit: r.exit, ok: true, first });
  } catch (e) {
    out.push({ name, ok: false, error: String(e && e.message || e).slice(0, 90) });
  }
}
return out;
`

const r = await c.callTool({ name: 'execute', arguments: { code, timeout_ms: 200000 } }, undefined, { timeout: 240000 })
const text = String(r.content?.[0]?.text ?? '')
let rows = []
try { rows = JSON.parse(JSON.parse(text).result) } catch { rows = null }
if (rows) {
  const good = rows.filter(r => r.ok && r.exit === 0)
  console.log(`WORKING: ${good.length}/${rows.length}`)
  for (const row of rows) console.log(`  ${row.ok && row.exit === 0 ? 'ok  ' : 'FAIL'} ${row.name.padEnd(9)} ${row.first ?? row.error ?? ''}`)
} else {
  console.log(text.replace(/\s+/g, ' ').slice(0, 600))
}
await c.close()
