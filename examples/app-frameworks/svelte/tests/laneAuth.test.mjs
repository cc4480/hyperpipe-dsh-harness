// Audit H2: harness-lane shared-token gate tests (mirrors opencode-shim
// shim-lib.test.mjs M3 style: node:test + node:assert/strict).
// Run: npm run test:lane  (node --experimental-strip-types --test)
import test from 'node:test';
import assert from 'node:assert/strict';
import { bearerAuthorized, harnessTokenGate } from '../src/lib/server/laneAuth.ts';

const KEY = 'secret-key-123';

test('bearerAuthorized: exact Bearer match', () => {
  assert.equal(bearerAuthorized('Bearer secret-key-123', KEY), true);
});

test('bearerAuthorized: scheme is case-insensitive', () => {
  assert.equal(bearerAuthorized('bearer secret-key-123', KEY), true);
  assert.equal(bearerAuthorized('BEARER secret-key-123', KEY), true);
});

test('bearerAuthorized: extra whitespace tolerated, edges trimmed', () => {
  assert.equal(bearerAuthorized('Bearer  secret-key-123 ', KEY), true);
  assert.equal(bearerAuthorized('  Bearer secret-key-123', KEY), true);
});

test('bearerAuthorized: wrong token rejected', () => {
  assert.equal(bearerAuthorized('Bearer wrong', KEY), false);
});

test('bearerAuthorized: prefix and extended tokens rejected', () => {
  assert.equal(bearerAuthorized('Bearer secret-key-12', KEY), false);
  assert.equal(bearerAuthorized('Bearer secret-key-1234', KEY), false);
});

test('bearerAuthorized: length mismatch is false, never throws', () => {
  assert.equal(bearerAuthorized('Bearer x', 'a-much-longer-secret-key-value'), false);
  assert.equal(bearerAuthorized('Bearer a-much-longer-secret-key-value', 'x'), false);
});

test('bearerAuthorized: missing or non-string header rejected', () => {
  assert.equal(bearerAuthorized(null, KEY), false);
  assert.equal(bearerAuthorized(undefined, KEY), false);
  assert.equal(bearerAuthorized(123, KEY), false);
});

test('bearerAuthorized: empty expected means unconfigured, always false', () => {
  assert.equal(bearerAuthorized('Bearer secret-key-123', ''), false);
  assert.equal(bearerAuthorized('Bearer ', ''), false);
});

test('bearerAuthorized: non-Bearer schemes and bare scheme rejected', () => {
  assert.equal(bearerAuthorized('Basic abc', KEY), false);
  assert.equal(bearerAuthorized('Bearer', KEY), false);
  assert.equal(bearerAuthorized('Bearer ', KEY), false);
  assert.equal(bearerAuthorized('', KEY), false);
});

test('harnessTokenGate: unset token fails open', () => {
  assert.deepEqual(harnessTokenGate(null, undefined), { ok: true });
  assert.deepEqual(harnessTokenGate('Bearer anything', undefined), { ok: true });
});

test('harnessTokenGate: empty-string token fails open', () => {
  assert.deepEqual(harnessTokenGate(null, ''), { ok: true });
});

test('harnessTokenGate: seated token + matching bearer passes', () => {
  assert.deepEqual(harnessTokenGate('Bearer secret-key-123', KEY), { ok: true });
});

test('harnessTokenGate: seated token + wrong bearer is 401 JSON', async () => {
  const d = harnessTokenGate('Bearer wrong', KEY);
  assert.equal(d.ok, false);
  assert.equal(d.response.status, 401);
  assert.equal(d.response.headers.get('content-type'), 'application/json');
  const body = await d.response.json();
  assert.match(body.error, /Bearer/);
});

test('harnessTokenGate: seated token + missing header is 401', () => {
  const d = harnessTokenGate(null, KEY);
  assert.equal(d.ok, false);
  assert.equal(d.response.status, 401);
});

test('harnessTokenGate: seated token + Basic scheme is 401', () => {
  const d = harnessTokenGate('Basic abc', KEY);
  assert.equal(d.ok, false);
  assert.equal(d.response.status, 401);
});
