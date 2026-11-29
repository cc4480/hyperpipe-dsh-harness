import fs from 'node:fs';
const cat = JSON.parse(fs.readFileSync('.catalog.json','utf8')).servers;
const cfg = JSON.parse(fs.readFileSync('../../mcp-servers.json','utf8')).servers;
const rows = [];
let total = 0;
for (const [name, info] of Object.entries(cat)) {
  const bytes = (info.tools||[]).reduce((n,t) => n + JSON.stringify({name:t.name,description:t.description,inputSchema:t.inputSchema}).length, 0);
  const mode = (cfg[name] && cfg[name].toolLoading) || 'eager';
  rows.push({ name, tools: (info.tools||[]).length, kb: +(bytes/1024).toFixed(1), tokens: Math.round(bytes/4), mode });
  total += bytes;
}
rows.sort((a,b) => b.tokens - a.tokens);
for (const r of rows) console.log(String(r.name).padEnd(15), String(r.tools).padStart(4), 'tools', String(r.kb).padStart(7), 'KB', String(r.tokens).padStart(7), 'tok', r.mode);
console.log('TOTAL'.padEnd(15), String(rows.reduce((n,r)=>n+r.tools,0)).padStart(4), 'tools', String((total/1024).toFixed(1)).padStart(7), 'KB', String(Math.round(total/4)).padStart(7), 'tok');
const eager = rows.filter(r => r.mode === 'eager');
console.log('EAGER PREVIOUS CONFIG:', eager.reduce((n,r)=>n+r.tokens,0), 'tok across', eager.reduce((n,r)=>n+r.tools,0), 'tools');
