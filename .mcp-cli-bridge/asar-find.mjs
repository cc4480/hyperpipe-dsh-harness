import fs from 'node:fs';
const fd = fs.openSync('/opt/DeepAI Code/resources/app.asar','r');
const head = Buffer.alloc(8); fs.readSync(fd, head, 0, 8, 0);
const headerSize = head.readUInt32LE(4);
const buf = Buffer.alloc(headerSize); fs.readSync(fd, buf, 0, headerSize, 8);
const jsonLen = buf.readUInt32LE(0);
const header = JSON.parse(buf.toString('utf8', 4, 4 + jsonLen));
const dataStart = 8 + headerSize;
const files = [];
function walk(node, prefix) {
  for (const [name, v] of Object.entries(node.files || {})) {
    const p = prefix + '/' + name;
    if (v.files) walk(v, p);
    else if (v.offset !== undefined) files.push({ path: p, offset: Number(v.offset), size: Number(v.size) });
  }
}
walk(header, '');
console.log('total files:', files.length, 'dataStart:', dataStart);
const hits = [];
for (const f of files) {
  if (!/\.(js|cjs|mjs|json)$/.test(f.path) || f.size > 3_000_000) continue;
  const b = Buffer.alloc(f.size); fs.readSync(fd, b, 0, f.size, dataStart + f.offset);
  const s = b.toString('utf8');
  if (s.includes('mcpServers')) hits.push(f.path);
}
console.log('files containing mcpServers:', hits.length);
for (const h of hits.slice(0, 15)) console.log(' ', h);
fs.writeFileSync('/tmp/asar-hits.json', JSON.stringify(hits));
