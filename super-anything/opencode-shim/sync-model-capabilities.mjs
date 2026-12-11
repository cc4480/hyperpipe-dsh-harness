#!/usr/bin/env node
// Sync per-model `input` capabilities in the app profile from the shim's
// `GET /v1/capabilities`. Every model keeps `text`; `image` is added when the
// upstream model declares image input, removed otherwise. Nothing else in the
// profile changes; a timestamped backup of the profile is written beside it.

import { readFileSync, writeFileSync, copyFileSync, renameSync, statSync, unlinkSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const PROFILE =
  process.env.DSH_PROFILE_PATH || join(homedir(), '.dsh/profiles/web/cordis.patch.yml');
const SHIM = process.env.SHIM_ORIGIN || 'http://127.0.0.1:3460';

const resp = await fetch(SHIM + '/v1/capabilities', { signal: AbortSignal.timeout(10_000) });
if (!resp.ok) throw new Error('GET /v1/capabilities -> HTTP ' + resp.status);
const catalog = await resp.json();

const known = new Set();
const imageCapable = new Set();
for (const c of catalog.data ?? []) {
  if (c.advertised === false) continue;
  const id = String(c.id ?? '').replace(/^opencode\//, '');
  if (!id) continue;
  known.add(id);
  if (c.image === true) imageCapable.add(id);
}
if (known.size === 0) throw new Error('no advertised models reported; refusing to rewrite profile');

const raw = readFileSync(PROFILE, 'utf8');
const eol = raw.includes('\r\n') ? '\r\n' : '\n';
const lines = raw.split(/\r?\n/);

// Locate `opencode:` provider, its `models:`, and the following `modelOverrides`.
const oc = lines.findIndex((l) => l.replace(/\s+$/, '') === '      opencode:');
if (oc < 0) throw new Error('no `opencode` provider in profile');
const start = lines.findIndex((l, i) => i > oc && l.replace(/\s+$/, '') === '        models:');
if (start < 0) throw new Error('no `models` under opencode provider');
let end = lines.findIndex((l, i) => i > start && l.replace(/\s+$/, '').startsWith('        modelOverrides'));
if (end < 0) throw new Error('no `modelOverrides` after opencode models');

const body = lines.slice(start + 1, end);

// Split into entries at '          - id: <id>'.
const entries = [];
const preamble = [];
let cur = null;
for (const l of body) {
  const m = l.match(/^          - id: (.+)$/);
  if (m) { if (cur) entries.push(cur); cur = { id: m[1].trim(), lines: [l] }; }
  else if (cur) cur.lines.push(l);
  else preamble.push(l); // keep stray lines between `models:` and the first entry
}
if (cur) entries.push(cur);

function rebuildInput(entryLines, wantImage) {
  const ls = [...entryLines];
  const items = wantImage ? ['text', 'image'] : ['text'];
  for (let i = 0; i < ls.length; i++) {
    // Block style: `input:` followed by `- item` lines (comment tolerated).
    const m = ls[i].match(/^( +)input:[ \t]*(#.*)?$/);
    if (m) {
      const listIndent = m[1].length + 2;
      const pad = ' '.repeat(listIndent);
      const itemRe = new RegExp('^' + ' '.repeat(listIndent) + '- ');
      let j = i + 1;
      while (j < ls.length && itemRe.test(ls[j])) j++;
      ls.splice(i + 1, j - (i + 1), ...items.map((x) => pad + '- ' + x));
      return ls;
    }
    // Flow style: `input: [text, image]` — rewrite in place so no duplicate
    // `input:` key is inserted.
    const f = ls[i].match(/^( +)input:[ \t]*\[[^\]]*\][ \t]*(#.*)?$/);
    if (f) {
      ls[i] = f[1] + 'input: [' + items.join(', ') + ']' + (f[2] ? ' ' + f[2] : '');
      return ls;
    }
  }
  // No `input:` field — insert one after `name:` if present, else at start+1.
  const nameIdx = ls.findIndex((l) => /^ +name:/.test(l));
  const at = nameIdx >= 0 ? nameIdx + 1 : 1;
  const block = ['            input:', '              - text'];
  if (wantImage) block.push('              - image');
  ls.splice(at, 0, ...block);
  return ls;
}

const rebuilt = [];
for (const e of entries) {
  const id = e.id.replace(/^opencode\//, '');
  const wantImage = imageCapable.has(id);
  rebuilt.push(...rebuildInput(e.lines, wantImage));
}

const newLines = [...lines.slice(0, start + 1), ...preamble, ...rebuilt, ...lines.slice(end)];
const newRaw = newLines.join(eol);

if (newRaw === raw) {
  console.log('no changes; profile already matches upstream capabilities');
} else {
  const backup = PROFILE + '.bak-capabilities-' + new Date().toISOString().replace(/[:.]/g, '-');
  copyFileSync(PROFILE, backup);
  // Atomic replace: write a temp file beside the profile, then rename, so a
  // crash mid-write can never leave a truncated profile. Keep the file mode.
  const tmp = PROFILE + '.tmp-' + process.pid + '-' + Date.now();
  try {
    writeFileSync(tmp, newRaw, { mode: statSync(PROFILE).mode & 0o777 });
    renameSync(tmp, PROFILE);
  } catch (e) {
    try { unlinkSync(tmp); } catch {}
    throw e;
  }
  console.log('updated', PROFILE);
  console.log('backup ', backup);
}
console.log('models:', known.size, '| image-capable:', [...imageCapable].sort().join(', '));
