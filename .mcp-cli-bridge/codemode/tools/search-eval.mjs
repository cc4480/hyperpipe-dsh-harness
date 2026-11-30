/** Search hit-rate eval: 30 natural-language intents, 2 per app, top-3 containment. */
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'
import { writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const CWD = resolve(HERE, '..')

const CASES = [
  ['rea', 'understand what this binary does', 'rea.binary_overview'],
  ['rea', 'open a compiled executable for analysis', 'rea.open_binary'],
  ['rea-android', 'inspect an apk permissions and manifest', 'rea-android.inspect_android_package'],
  ['rea-android', 'check the signing certificate of an apk', 'rea-android.inspect_apk_signature'],
  ['craft-anything', 'start a clean-room investigation of a file', 'craft-anything.core_target_open'],
  ['craft-anything', 'see which tool groups are available for app analysis', 'craft-anything.list_toolsets'],
  ['rust-anything', 'plan a typescript to rust port', 'rust-anything.analyze'],
  ['rust-anything', 'compare recorded behavior against a rust port', 'rust-anything.diff'],
  ['webcrawl-anything', 'search the web for recent documentation', 'webcrawl-anything.web_search'],
  ['webcrawl-anything', 'read the contents of a web page', 'webcrawl-anything.web_read'],
  ['api-anything', 'find websites with a learned api', 'api-anything.list_sites'],
  ['api-anything', 'call an operation on a learned site', 'api-anything.call_operation'],
  ['parse-anything', 'extract text from a pdf document', 'cli-bridge.parse_document'],
  ['parse-anything', 'read a scanned image with ocr', 'cli-bridge.parse_document'],
  ['mcp-anything', 'generate an mcp server from a spec', 'cli-bridge.mcp_generate'],
  ['mcp-anything', 'validate a generated mcp server', 'cli-bridge.mcp_validate'],
  ['CLI-Anything', 'list installable command line harnesses', 'cli-bridge.cli_hub_list'],
  ['CLI-Anything', 'install a cli harness by name', 'cli-bridge.cli_hub_install'],
  ['alterego', 'take a screenshot of the desktop', 'alterego.screenshot'],
  ['alterego', 'list open windows', 'alterego.list_windows'],
  ['superagent', 'read the orchestrator settings', 'superagent.orchestrator_read'],
  ['superagent', 'accept a request as a ticket', 'superagent.orchestrator_route'],
  ['binbridge', 'run a whitelisted binary', 'binbridge.run_binary'],
  ['binbridge', 'list the whitelisted binaries', 'binbridge.list_binaries'],
  ['skarn', 'find a tool by its namespaced name', 'skarn.search'],
  ['skarn', 'read a tools schema', 'skarn.read_tool_docs'],
  ['binary-anything', 'run an executable from the binary manifest', 'binary-anything.binary_run'],
  ['binary-anything', 'list available code-mode binaries', 'binary-anything.binary_list'],
  ['autonomy-anything', 'queue a goal for the autonomy loop', 'autonomy-anything.autonomy_queue'],
  ['autonomy-anything', 'check the autonomy loop status', 'autonomy-anything.autonomy_status'],
]

const client = new Client({ name: 'search-eval', version: '1' }, { capabilities: {} })
await client.connect(new StdioClientTransport({
  command: process.execPath, args: ['server.js'], cwd: CWD,
  env: { ...process.env, CODEMODE_CONFIG: CWD + '/upstreams.json', CODEMODE_CATALOG: CWD + '/.catalog.json', CODEMODE_SELF_UPDATE: '0' },
}))

const results = []
for (const [app, query, target] of CASES) {
  const res = await client.callTool({ name: 'search', arguments: { query, limit: 3 } })
  const text = res.content?.[0]?.text || '[]'
  let hits = []
  try { hits = JSON.parse(text) } catch {}
  const names = hits.map(h => h.tool)
  const rank = names.indexOf(target)
  results.push({ app, query, target, rank: rank === -1 ? null : rank + 1, top3: names })
}
await client.close()

const perApp = {}
for (const r of results) {
  perApp[r.app] ??= { hits: 0, n: 0 }
  perApp[r.app].n++
  if (r.rank) perApp[r.app].hits++
}
const summary = {
  method: 'codemode search(query, limit=3); hit = target tool in top 3; tool = server.name',
  total: results.length,
  hits: results.filter(r => r.rank).length,
  hit_rate: Math.round(results.filter(r => r.rank).length / results.length * 1000) / 10,
  per_app: Object.fromEntries(Object.entries(perApp).map(([k, v]) => [k, v.hits + '/' + v.n])),
  misses: results.filter(r => !r.rank).map(r => ({ app: r.app, query: r.query, target: r.target, top3: r.top3 })),
  results,
}
writeFileSync(resolve(HERE, 'search-eval.json'), JSON.stringify(summary, null, 2) + '\n')
console.log(JSON.stringify({ hit_rate: summary.hit_rate, hits: summary.hits + '/' + summary.total, per_app: summary.per_app, misses: summary.misses }, null, 2))
