import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'
const cwd = '/home/celos/.deepai-code/scratch/2026-11-29-ok-i-want-to-clone-b050f7b3/.mcp-cli-bridge/codemode'
const c = new Client({ name: 'p', version: '1' }, { capabilities: {} })
await c.connect(new StdioClientTransport({ command: process.execPath, args: ['server.js'], cwd,
  env: { ...process.env, CODEMODE_CONFIG: cwd + '/upstreams.json', CODEMODE_CATALOG: '/tmp/catalog-java.json' } }))
const r = await c.callTool({ name: 'execute', arguments: { code: "const out=[];for (const a of [['--version'],['-v'],['version'],['--help']]) { try { const r=await codemode.call('binbridge.run_binary',{name:'gobuster',args:a,timeoutMs:10000}); out.push({a:a.join(' '),exit:r.exit,first:String(r.stdout||r.stderr).split('\\n')[0].slice(0,60)});} catch(e){out.push({a:a.join(' '),err:String(e.message).slice(0,60)})} } return out;", timeout_ms: 60000 } }, undefined, { timeout: 90000 })
console.log(String(r.content?.[0]?.text ?? '').replace(/\s+/g, ' ').slice(0, 400))
await c.close()
