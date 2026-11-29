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
for (const f of files) {
  if (!/\.(js|mjs|cjs)$/.test(f.path) || f.path.includes('/node_modules/') || f.size > 20_000_000) continue;
  const b = Buffer.alloc(f.size); fs.readSync(fd, b, 0, f.size, dataStart + f.offset);
  const s = b.toString('utf8');
  const i = s.indexOf('cordis.patch.yml');
  if (i < 0) continue;
  console.log('FILE', f.path, f.size);
  console.log(s.slice(Math.max(0, i - 800), i + 500).replace(/\n/g, ' '));
  console.log('---');
}
