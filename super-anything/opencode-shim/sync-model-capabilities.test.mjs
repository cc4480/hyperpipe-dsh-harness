// Regression tests for sync-model-capabilities.mjs (audit S9).
// Run: node --test opencode-shim/*.test.mjs
// The script is exercised as a child process against a stub catalog server
// and a throwaway profile copy; the real profile is never touched.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { execFile } from 'node:child_process';
import { mkdtempSync, writeFileSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const SCRIPT = join(HERE, 'sync-model-capabilities.mjs');

// Indentation must match what the script locates: 6-space provider, 8-space
// models/modelOverrides, 10-space entries.
const FIXTURE = [
  'plugins:',
  '  - id: llm',
  '    config:',
  '      providers:',
  '      opencode:',
  '        models:',
  '          # stray comment that must survive',
  '          - id: alpha',
  '            name: Alpha',
  '            input:',
  '              - text',
  '              - image',
  '          - id: beta',
  '            name: Beta',
  '            input: [text, image]',
  '          - id: gamma',
  '            name: Gamma',
  '        modelOverrides: {}',
  '',
].join('\n');

const CATALOG = { data: [
  { id: 'opencode/alpha', image: false, advertised: true },
  { id: 'opencode/beta', image: true, advertised: true },
  { id: 'opencode/gamma', image: true, advertised: true },
  { id: 'opencode/delta', image: true, advertised: false },
] };

function runScript(profilePath, origin) {
  return new Promise((resolve, reject) => {
    execFile(process.execPath, [SCRIPT], {
      env: { ...process.env, DSH_PROFILE_PATH: profilePath, SHIM_ORIGIN: origin },
      timeout: 20_000,
    }, (err, stdout, stderr) => err ? reject(Object.assign(err, { stdout, stderr })) : resolve({ stdout, stderr }));
  });
}

async function withStub(catalog, fn) {
  const server = createServer((req, res) => {
    if (req.url === '/v1/capabilities') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(catalog));
    } else { res.writeHead(404); res.end(); }
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  try { await fn('http://127.0.0.1:' + server.address().port); }
  finally { await new Promise((r) => server.close(r)); }
}

function entryBlock(raw, id) {
  const lines = raw.split('\n');
  const start = lines.findIndex((l) => l === '          - id: ' + id);
  assert.ok(start >= 0, 'entry ' + id + ' present');
  let end = start + 1;
  while (end < lines.length && !/^          - id: /.test(lines[end]) && !/^        modelOverrides/.test(lines[end])) end++;
  return lines.slice(start, end).join('\n') + '\n';
}

test('sync preserves preamble, rewrites block and flow input, inserts missing input', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'shim-sync-test-'));
  try {
    const profile = join(dir, 'cordis.patch.yml');
    writeFileSync(profile, FIXTURE, { mode: 0o600 });
    await withStub(CATALOG, async (origin) => {
      await runScript(profile, origin);
      const out = readFileSync(profile, 'utf8');
      // Stray line between models: and the first entry survives.
      assert.match(out, /        models:\n          # stray comment that must survive\n          - id: alpha/);
      // alpha: block-style image removed.
      const alpha = entryBlock(out, 'alpha');
      assert.match(alpha, /            input:\n              - text\n/);
      assert.ok(!alpha.includes('- image'));
      // beta: flow style kept inline, exactly one input: key.
      const beta = entryBlock(out, 'beta');
      assert.match(beta, /            input: \[text, image\]/);
      assert.equal((beta.match(/input:/g) ?? []).length, 1);
      // gamma: missing input inserted after name with text+image.
      const gamma = entryBlock(out, 'gamma');
      assert.match(gamma, /            name: Gamma\n            input:\n              - text\n              - image/);
      assert.equal((gamma.match(/input:/g) ?? []).length, 1);
      // Unadvertised delta is not added.
      assert.ok(!out.includes('delta'));
      // Idempotent: a second run reports no changes.
      const second = await runScript(profile, origin);
      assert.match(second.stdout, /no changes/);
    });
    const files = readdirSync(dir);
    assert.ok(files.some((f) => f.includes('.bak-capabilities-')), 'backup written');
    assert.ok(!files.some((f) => f.includes('.tmp-')), 'no temp file left behind');
    assert.equal(statSync(profile).mode & 0o777, 0o600, 'file mode preserved');
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('sync removes image from flow-style input without duplicating the key', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'shim-sync-test-'));
  try {
    const profile = join(dir, 'cordis.patch.yml');
    writeFileSync(profile, FIXTURE);
    const catalog = { data: [
      { id: 'opencode/alpha', image: true, advertised: true },
      { id: 'opencode/beta', image: false, advertised: true },
      { id: 'opencode/gamma', image: false, advertised: true },
    ] };
    await withStub(catalog, async (origin) => {
      await runScript(profile, origin);
      const out = readFileSync(profile, 'utf8');
      const beta = entryBlock(out, 'beta');
      assert.match(beta, /            input: \[text\]/);
      assert.equal((beta.match(/input:/g) ?? []).length, 1);
      assert.equal((out.match(/input:/g) ?? []).length, 3);
    });
  } finally { rmSync(dir, { recursive: true, force: true }); }
});