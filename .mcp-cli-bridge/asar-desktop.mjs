import fs from 'node:fs';
const fd = fs.openSync('/opt/DeepAI Code/resources/app.asar','r');
const head = Buffer.alloc(16); fs.readSync(fd, head, 0, 16, 0);
const headerSize = head.readUInt32LE(4);
const total = 8 + headerSize;
const buf = Buffer.alloc(total - 16); fs.readSync(fd, buf, 0, total - 16, 16);
const text = buf.toString('utf8');
const header = JSON.parse(text.slice(0, text.lastIndexOf('}') + 1));
const dataStart = 16 + Buffer.byteLength(text.slice(0, text.lastIndexOf('}') + 1));
const files = [];
(function walk(node, prefix) {
  for (const [name, v] of Object.entries(node.files || {})) {
    const p = prefix + '/' + name;
    if (v.files) walk(v, p);
    else if (v.offset !== undefined) files.push({ path: p, offset: Number(v.offset), size: Number(v.size) });
  }
})(header, '');
const app = files.filter(f => /apps\/desktop|apps\/web|apps\/ui/.test(f.path) && /\.(js|mjs|cjs)$/.test(f.path));
console.log('desktop files:', app.length);
let hits = 0;
for (const f of app) {
  const b = Buffer.alloc(f.size); fs.readSync(fd, b, 0, f.size, dataStart + f.offset);
  const s = b.toString('utf8');
  let i = s.indexOf('mcpServers');
  if (i < 0) continue;
  console.log('\n=== ' + f.path + ' ===');
  console.log(s.slice(Math.max(0, i - 400), i + 500).replace(/\n/g, ' '));
  if (++hits >= 3) break;
}
console.log('hits:', hits);
