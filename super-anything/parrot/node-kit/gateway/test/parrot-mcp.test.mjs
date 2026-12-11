// parrot-mcp: four tools over the compact catalog, tier + scope enforced.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const SERVER = join(HERE, '..', '..', 'parrot-mcp.mjs');
const FIXTURE = join(HERE, 'fixtures', 'catalog-compact.json');

function rpc(requests) {
  return new Promise((resolve, reject) => {
    const dir = mkdtempSync(join(tmpdir(), 'parrot-mcp-'));
    const child = spawn(process.execPath, [SERVER], {
      env: { ...process.env, PARROT_CATALOG: FIXTURE, PARROT_AUDIT_LOG: join(dir, 'audit.log'), PARROT_ENABLE_DESTRUCTIVE: '0' },
      stdio: ['pipe', 'pipe', 'pipe'],
    });
    let out = '';
    let err = '';
    child.stdout.on('data', (c) => { out += c.toString(); });
    child.stderr.on('data', (c) => { err += c.toString(); });
    child.on('error', reject);
    child.on('close', (code) => {
      if (code !== 0) return reject(new Error('server exited ' + code + ': ' + err));
      const replies = {};
      for (const line of out.trim().split('\n')) {
        if (!line.trim()) continue;
        const msg = JSON.parse(line);
        replies[msg.id] = msg;
      }
      resolve(replies);
    });
    for (const r of requests) child.stdin.write(JSON.stringify(r) + '\n');
    child.stdin.end();
  });
}

const req = (id, method, params) => ({ jsonrpc: '2.0', id, method, params });
const call = (id, name, args) => req(id, 'tools/call', { name, arguments: args });
const body = (reply) => JSON.parse(reply.result.content[0].text);

test('parrot-mcp exposes exactly search/info/help/run', async () => {
  const r = await rpc([req(1, 'initialize', {}), req(2, 'tools/list')]);
  assert.equal(r[1].result.serverInfo.name, 'parrot');
  assert.deepEqual(r[2].result.tools.map((t) => t.name).sort(), ['help', 'info', 'run', 'search']);
});

test('search returns tier + category + path', async () => {
  const r = await rpc([call(1, 'search', { query: 'nmap', limit: 2 })]);
  const out = body(r[1]);
  assert.equal(out.tools[0].name, 'nmap');
  assert.equal(out.tools[0].tier, 'network');
  assert.equal(out.tools[0].path, '/usr/bin/nmap');
});

test('run executes a local binary and returns stdout + exit code', async () => {
  const r = await rpc([call(1, 'run', { name: 'jq', args: ['--version'] })]);
  const out = body(r[1]);
  assert.equal(out.exit_code, 0);
  assert.match(out.stdout, /jq-/);
});

test('run accepts an explicit timeout budget', async () => {
  const r = await rpc([call(1, 'run', { name: 'jq', args: ['--version'], timeout_ms: 5000 })]);
  const out = body(r[1]);
  assert.equal(out.exit_code, 0);
  assert.match(out.stdout, /jq-/);
});

test('run refuses an out-of-scope target before spawning', async () => {
  const r = await rpc([call(1, 'run', { name: 'nmap', args: ['-sn', '8.8.8.8'] })]);
  assert.equal(r[1].result.isError, true);
  assert.match(r[1].result.content[0].text, /ScopeGate: target\(s\) out of scope/);
});

test('run refuses a destructive-class binary unless opted in', async () => {
  const r = await rpc([call(1, 'run', { name: 'wipe-test', args: [] })]);
  assert.equal(r[1].result.isError, true);
  assert.match(r[1].result.content[0].text, /destructive-class/);
});
