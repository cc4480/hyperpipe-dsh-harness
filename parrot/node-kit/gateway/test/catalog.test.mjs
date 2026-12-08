// Compact catalog (v2) and lazy native bindings.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

import { loadNativeCatalog, NativeRunner } from '../native.mjs';
import { Sandbox } from '../sandbox.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const FIXTURE = join(HERE, 'fixtures', 'catalog-compact.json');

const fakeAudit = () => ({ append: (e) => ({ seq: 1, ...e }) });
const fakeUpstream = () => ({ callTool: async (name, args) => ({ tool: name, args }) });
const fakeNative = () => {
  const tools = { jq: { path: '/usr/bin/jq', category: 'general', risk: 'standard' }, nmap: { path: '/usr/bin/nmap', category: 'network', risk: 'standard' } };
  return {
    names: () => Object.keys(tools),
    has: (n) => n in tools,
    run: async (name, argv) => ({ stdout: `${name}:${argv.join(',')}`, stderr: '', exit_code: 0 }),
    describe: (name) => ({ name, ...tools[name] }),
  };
};

test('v2: compact rows reconstruct path, category, and risk', () => {
  const t = loadNativeCatalog(FIXTURE);
  assert.equal(t.length, 4);
  assert.equal(t.find((x) => x.name === 'nmap').path, '/usr/bin/nmap');
  assert.equal(t.find((x) => x.name === 'nmap').category, 'network');
  assert.equal(t.find((x) => x.name === 'jq').risk, 'standard');
});

test('v2: rows carry an explicit safety tier', () => {
  const t = loadNativeCatalog(FIXTURE);
  const tier = (n) => t.find((x) => x.name === n).tier;
  assert.equal(tier('jq'), 'local');
  assert.equal(tier('nmap'), 'network');
  assert.equal(tier('wipe-test'), 'destructive');
  assert.equal(tier('burpsuite'), 'gui');
});

test('tiers: destructive and GUI classes are refused before spawn', async () => {
  const runner = new NativeRunner({ catalog: loadNativeCatalog(FIXTURE), audit: fakeAudit(), engagementsFile: '', enableDestructive: false });
  await assert.rejects(() => runner.run('wipe-test', []), /destructive-class/);
  await assert.rejects(() => runner.run('burpsuite', []), /GUI-class/);
});

test('tiers: an out-of-scope target is refused before spawn', async () => {
  const runner = new NativeRunner({ catalog: loadNativeCatalog(FIXTURE), audit: fakeAudit(), engagementsFile: '', enableDestructive: false });
  await assert.rejects(() => runner.run('nmap', ['-sn', '8.8.8.8']), /out of scope/);
});

test('lazy: tools.run reaches a native binary without prebuilt closures', async () => {
  const sandbox = new Sandbox({ upstream: fakeUpstream(), nativeRunner: fakeNative(), allowedTools: ['read_file'], audit: fakeAudit() });
  const out = await sandbox.execute("return await tools.run('jq', ['--version'])");
  assert.equal(out.ok, true);
  assert.match(out.result, /jq:--version/);
});

test('lazy: run(name) with no argv sends an empty argument array', async () => {
  const sandbox = new Sandbox({ upstream: fakeUpstream(), nativeRunner: fakeNative(), allowedTools: ['read_file'], audit: fakeAudit() });
  const out = await sandbox.execute("return await tools.run('jq')");
  assert.equal(out.ok, true);
  assert.match(out.result, /jq:/);
});

test('lazy: tools["name"] still resolves a native binary', async () => {
  const sandbox = new Sandbox({ upstream: fakeUpstream(), nativeRunner: fakeNative(), allowedTools: ['read_file'], audit: fakeAudit() });
  const out = await sandbox.execute("return await tools['nmap'](['-sV', '127.0.0.1'])");
  assert.equal(out.ok, true);
  assert.match(out.result, /nmap:-sV,127.0.0.1/);
});

test('lazy: an unknown native name still fails closed', async () => {
  const sandbox = new Sandbox({ upstream: fakeUpstream(), nativeRunner: fakeNative(), allowedTools: ['read_file'], audit: fakeAudit() });
  const out = await sandbox.execute("return await tools.run('rm', ['-rf', '/'])");
  assert.equal(out.ok, false);
  assert.match(out.error, /ToolNotAllowed/);
});
