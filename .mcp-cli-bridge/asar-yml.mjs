import fs from 'node:fs';
const fd = fs.openSync('/opt/DeepAI Code/resources/app.asar','r');
const head = Buffer.alloc(16); fs.readSync(fd, head, 0, 16, 0);
const headerSize = head.readUInt32LE(4);
const total = 8 + headerSize;
const buf = Buffer.alloc(total - 16); fs.readSync(fd, buf, 0, total - 16, 16);
const text = buf.toString('utf8');
const header = JSON.parse(text.slice(0, text.lastIndexOf('}') + 1));
const out = [];
(function walk(node, prefix) {
  for (const [name, v] of Object.entries(node.files || {})) {
    const p = prefix + '/' + name;
    if (v.files) walk(v, p);
    else if (/\.(ya?ml)$/.test(name) && /@deepseek-ai/.test(p)) out.push({ p, size: Number(v.size) });
  }
})(header, '');
for (const f of out.slice(0, 40)) console.log(f.size.toString().padStart(7), f.p);
console.log('count', out.length);
