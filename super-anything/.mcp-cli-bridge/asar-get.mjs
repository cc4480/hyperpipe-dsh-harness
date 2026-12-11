import fs from 'node:fs';
import path from 'node:path';
const [want, outPath] = process.argv.slice(2);
const fd = fs.openSync('/opt/DeepAI Code/resources/app.asar','r');
const head = Buffer.alloc(16); fs.readSync(fd, head, 0, 16, 0);
const headerSize = head.readUInt32LE(4);
const total = 8 + headerSize;
const buf = Buffer.alloc(total - 16); fs.readSync(fd, buf, 0, total - 16, 16);
const text = buf.toString('utf8');
const header = JSON.parse(text.slice(0, text.lastIndexOf('}') + 1));
const dataStart = 16 + Buffer.byteLength(text.slice(0, text.lastIndexOf('}') + 1));
const parts = want.split('/').filter(Boolean);
let cur = header;
for (let i = 0; i < parts.length; i++) {
  cur = (cur.files || {})[parts[i]];
  if (!cur) { console.log('MISSING', want); process.exit(1); }
}
const b = Buffer.alloc(Number(cur.size));
fs.readSync(fd, b, 0, Number(cur.size), dataStart + Number(cur.offset));
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, b.toString('utf8'));
console.log('WROTE', cur.size, '->', outPath);
