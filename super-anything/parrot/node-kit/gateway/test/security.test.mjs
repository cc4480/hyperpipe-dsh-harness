// Regression tests for the audit findings (C1, C3, C4, H1, H2).
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { Sandbox } from '../sandbox.mjs';
import { AuditChain, verifyChain } from '../audit.mjs';
import { parseArgv, targetInScope, loadEngagements } from '../native.mjs';
import { authHeaderMatches } from '../auth.mjs';

const fakeAudit = () => {
  const events = [];
  return {
    events,
    append: (e) => {
      const full = { seq: events.length + 1, ...e };
      events.push(full);
      return full;
    },
  };
};

const fakeUpstream = () => ({ callTool: async (name, args) => ({ tool: name, args }) });

test('C1: sandbox cannot reach process through a host function constructor', async () => {
  const sandbox = new Sandbox({ upstream: fakeUpstream(), allowedTools: ['read_file'], audit: fakeAudit() });
  const out = await sandbox.execute("return console.log.constructor('return process')().version");
  assert.equal(out.ok, false);
  assert.match(out.error, /Code generation from strings/);
});

test('C1: sandbox cannot reach process through a tool function constructor', async () => {
  const sandbox = new Sandbox({ upstream: fakeUpstream(), allowedTools: ['read_file'], audit: fakeAudit() });
  const out = await sandbox.execute("return tools.read_file.constructor('return process')().version");
  assert.equal(out.ok, false);
});

test('C1: objects returned by a tool are context-native, not host objects', async () => {
  const sandbox = new Sandbox({ upstream: fakeUpstream(), allowedTools: ['read_file'], audit: fakeAudit() });
  const out = await sandbox.execute(
    "const r = await tools.read_file({}); return r.constructor.constructor('return process')().version",
  );
  assert.equal(out.ok, false);
});

test('sandbox still runs legitimate tool calls and returns their value', async () => {
  const sandbox = new Sandbox({ upstream: fakeUpstream(), allowedTools: ['read_file'], audit: fakeAudit() });
  const out = await sandbox.execute(
    "const r = await tools.read_file({ path: '/a' }); return r.tool + ':' + r.args.path",
  );
  assert.equal(out.ok, true);
  assert.equal(out.result, 'read_file:/a');
});

test('sandbox denies tools outside the allowed set', async () => {
  const sandbox = new Sandbox({ upstream: fakeUpstream(), allowedTools: ['read_file'], audit: fakeAudit() });
  const out = await sandbox.execute("await tools.exec({ cmd: 'id' })");
  assert.equal(out.ok, false);
  assert.match(out.error, /ToolNotAllowed/);
});

test('H1: sandbox receipts a start and an end entry', async () => {
  const audit = fakeAudit();
  const sandbox = new Sandbox({ upstream: fakeUpstream(), allowedTools: ['read_file'], audit });
  await sandbox.execute('return 1');
  assert.deepEqual(audit.events.map((e) => e.phase), ['start', 'end']);
  assert.equal(audit.events[1].start_seq, audit.events[0].seq);
});

test('H2: a valid chain verifies', () => {
  const dir = mkdtempSync(join(tmpdir(), 'parrot-audit-'));
  const file = join(dir, 'audit.log');
  const chain = new AuditChain(file);
  chain.append({ event: 'a' });
  chain.append({ event: 'b' });
  chain.append({ event: 'c' });
  const result = verifyChain(file);
  assert.equal(result.ok, true);
  assert.equal(result.entries, 3);
});

test('H2: an edited entry fails verification', () => {
  const dir = mkdtempSync(join(tmpdir(), 'parrot-audit-'));
  const file = join(dir, 'audit.log');
  const chain = new AuditChain(file);
  chain.append({ event: 'a' });
  chain.append({ event: 'b' });
  const lines = readFileSync(file, 'utf8').trim().split('\n');
  const second = JSON.parse(lines[1]);
  second.event = 'tampered';
  lines[1] = JSON.stringify(second);
  writeFileSync(file, lines.join('\n') + '\n');
  const result = verifyChain(file);
  assert.equal(result.ok, false);
  assert.equal(result.why, 'hash mismatch');
});

test('H2: a deleted middle entry fails verification', () => {
  const dir = mkdtempSync(join(tmpdir(), 'parrot-audit-'));
  const file = join(dir, 'audit.log');
  const chain = new AuditChain(file);
  chain.append({ event: 'a' });
  chain.append({ event: 'b' });
  chain.append({ event: 'c' });
  const lines = readFileSync(file, 'utf8').trim().split('\n');
  writeFileSync(file, [lines[0], lines[2]].join('\n') + '\n');
  const result = verifyChain(file);
  assert.equal(result.ok, false);
  assert.match(result.why, /sequence gap|prev mismatch/);
});

test('H2: appending to a corrupt tail is refused, not silently restarted', () => {
  const dir = mkdtempSync(join(tmpdir(), 'parrot-audit-'));
  const file = join(dir, 'audit.log');
  new AuditChain(file).append({ event: 'a' });
  writeFileSync(file, readFileSync(file, 'utf8') + 'not json\n');
  assert.throws(() => new AuditChain(file), /unreadable entry/);
});

test('C4: --flag=value is parsed as a target', () => {
  assert.deepEqual(parseArgv(['--url=https://evil.com'], 'nmap').targets, ['evil.com']);
});

test('C4: IPv6 and host:port are parsed as targets', () => {
  assert.deepEqual(parseArgv(['2001:db8::1'], 'nmap').targets, ['2001:db8::1']);
  assert.deepEqual(parseArgv(['[2001:db8::1]'], 'nmap').targets, ['2001:db8::1']);
  assert.deepEqual(parseArgv(['example.com:8443'], 'nmap').targets, ['example.com']);
});

test('C4: a hostname under a real TLD such as .sh is a target, not a file', () => {
  assert.deepEqual(parseArgv(['target.sh'], 'nmap').targets, ['target.sh']);
});

test('C4: file-of-targets flags are refused for active tools only', () => {
  assert.equal(parseArgv(['-iL', 'targets.txt'], 'nmap').fileOfTargets, '-iL');
  assert.equal(parseArgv(['--targets-file=list.txt'], 'nmap').fileOfTargets, '--targets-file=list.txt');
  assert.equal(parseArgv(['-iL', 'targets.txt'], 'ls').fileOfTargets, undefined);
});

test('C4: output files are not targets', () => {
  assert.deepEqual(parseArgv(['-oN', 'out.txt', '10.0.0.1'], 'nmap').targets, ['10.0.0.1']);
  assert.deepEqual(parseArgv(['--output=/tmp/out.txt', '10.0.0.1'], 'nmap').targets, ['10.0.0.1']);
});

test('C4: paths are not targets', () => {
  assert.deepEqual(parseArgv(['/tmp/list.txt', './x', '../y', '~/z'], 'nmap').targets, []);
});

test('scope: exact domain, CIDR, self, and denial', () => {
  const engagements = [{ id: 'e1', verified: true, targets: ['example.com', '10.0.0.0/24'] }];
  assert.equal(targetInScope('example.com', engagements).inScope, true);
  assert.equal(targetInScope('EXAMPLE.COM.', engagements).inScope, true);
  assert.equal(targetInScope('10.0.0.5', engagements).inScope, true);
  assert.equal(targetInScope('10.0.1.5', engagements).inScope, false);
  assert.equal(targetInScope('evil.com', engagements).inScope, false);
  assert.equal(targetInScope('127.0.0.1', engagements).inScope, true);
});

test('scope: expired or unparseable engagements are not loaded', () => {
  const dir = mkdtempSync(join(tmpdir(), 'parrot-eng-'));
  const file = join(dir, 'engagements.json');
  writeFileSync(file, JSON.stringify({
    engagements: [
      { id: 'ok', verified: true, targets: ['good.example'] },
      { id: 'expired', verified: true, targets: ['old.example'], expires: '2020-01-01T00:00:00Z' },
      { id: 'bad', verified: true, targets: ['bad.example'], expires: 'not-a-date' },
      { id: 'unverified', verified: false, targets: ['nope.example'] },
    ],
  }));
  const ids = loadEngagements(file).map((e) => e.id);
  assert.deepEqual(ids, ['ok']);
});

test('C3: auth fails closed for missing, empty, and wrong tokens', () => {
  assert.equal(authHeaderMatches('Bearer abc', 'abc'), true);
  assert.equal(authHeaderMatches('Bearer abd', 'abc'), false);
  assert.equal(authHeaderMatches(undefined, 'abc'), false);
  assert.equal(authHeaderMatches('Bearer x', ''), false);
  assert.equal(authHeaderMatches('Basic abc', 'abc'), false);
});
