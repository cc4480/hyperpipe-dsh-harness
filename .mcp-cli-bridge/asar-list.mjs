import fs from 'node:fs';
const fd = fs.openSync('/opt/DeepAI Code/resources/app.asar','r');
const head = Buffer.alloc(16); fs.readSync(fd, head, 0, 16, 0);
const headerSize = head.readUInt32LE(4);
const jsonLen = head.readUInt32LE(8);
const buf = Buffer.alloc(headerSize); fs.readSync(fd, buf, 0, headerSize, 8);
const header = JSON.parse(buf.toString('utf8', 0, jsonLen));
const dataStart = 8 + headerSize;
const out = [];
function walk(node, prefix) {
  for (const [name, v] of Object.entries(node.files || {})) {
    const p = prefix + '/' + name;
    if (v.files) walk(v, p);
    else if (/mcp|settings/i.test(name) && v.offset !== undefined) out.push({ path: p, offset: +v.offset, size: v.size });
  }
}
walk(header, '');
console.log('matches:', out.length);
for (const f of out.slice(0, 40)) console.log(f.size.toString().padStart(9), f.path);
fs.writeFileSync('/tmp/asar-index.json', JSON.stringify(out));
