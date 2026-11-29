import fs from 'node:fs';
const fd = fs.openSync('/opt/DeepAI Code/resources/app.asar','r');
const head = Buffer.alloc(16); fs.readSync(fd, head, 0, 16, 0);
const headerSize = head.readUInt32LE(4);
const total = 8 + headerSize;
const buf = Buffer.alloc(total - 16); fs.readSync(fd, buf, 0, total - 16, 16);
const text = buf.toString('utf8');
const header = JSON.parse(text.slice(0, text.lastIndexOf('}') + 1));
const paths = [];
(function walk(node, prefix) {
  for (const [name, v] of Object.entries(node.files || {})) {
    const p = prefix + '/' + name;
    if (v.files) walk(v, p);
    else paths.push(p);
  }
})(header, '');
const pkgs = new Set();
for (const p of paths) {
  const m = p.match(/^\/node_modules\/(@deepseek-ai\/[^/]+)/);
  if (m) pkgs.add(m[1]);
}
console.log([...pkgs].sort().join('\n'));
