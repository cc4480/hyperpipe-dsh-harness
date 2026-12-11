#!/usr/bin/env node
/**
 * Inspects an installed DeepAI Code (`app.asar`) on Parrot OS / Linux / Windows
 * to discover its built-in model endpoints, harness ports, and MCP/tool config
 * without modifying the original app.
 *
 * Usage:
 *   node scripts/inspect-deepai-code.mjs ["/opt/DeepAI Code/resources/app.asar"]
 */
import fs from "node:fs";

const target = process.argv[2] || "/opt/DeepAI Code/resources/app.asar";
if (!fs.existsSync(target)) {
  console.error(`Not found: ${target}`);
  console.error("Pass the path to app.asar (e.g. /opt/DeepAI Code/resources/app.asar).");
  process.exit(1);
}

const fd = fs.openSync(target, "r");
const head = Buffer.alloc(16);
fs.readSync(fd, head, 0, 16, 0);
const headerSize = head.readUInt32LE(4);
const buf = Buffer.alloc(8 + headerSize - 16);
fs.readSync(fd, buf, 0, buf.length, 16);
const text = buf.toString("utf8");
const jsonText = text.slice(0, text.lastIndexOf("}") + 1);
const header = JSON.parse(jsonText);
const dataStart = 16 + Buffer.byteLength(jsonText);

const files = [];
(function walk(node, prefix) {
  for (const [name, v] of Object.entries(node.files || {})) {
    const p = `${prefix}/${name}`;
    if (v.files) walk(v, p);
    else if (v.offset !== undefined) {
      files.push({ path: p, offset: Number(v.offset), size: Number(v.size) });
    }
  }
})(header, "");

console.log(`Indexed ${files.length} files in ${target}`);

const interesting = new Set();
for (const f of files) {
  if (!/\.(js|mjs|cjs|json)$/.test(f.path) || f.path.includes("/node_modules/") || f.size > 15_000_000) {
    continue;
  }
  const b = Buffer.alloc(f.size);
  fs.readSync(fd, b, 0, f.size, dataStart + f.offset);
  const s = b.toString("utf8");
  const urls = s.match(/https?:\/\/[A-Za-z0-9.:_-]+(?:\/v1|\/api\/[A-Za-z0-9/_-]+)?/g) || [];
  for (const u of urls) {
    if (/deepseek|deepai|openai|127\.0\.0\.1|localhost|v1|model/i.test(u)) {
      interesting.add(`${f.path} -> ${u}`);
    }
  }
}

console.log("\nDiscovered endpoints / model references:");
for (const line of [...interesting].slice(0, 60)) {
  console.log(" ", line);
}
