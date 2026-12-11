/**
 * Sandbox confinement regression (audit P1, 2026-12-11).
 * Run: node --test .mcp-cli-bridge/codemode/test/sandbox-confinement.test.mjs
 *
 * Reproduces the verified audit escape — a host-realm value in the vm
 * context let programs climb .constructor.constructor to the host Function
 * and read process/env of the gateway. Asserts the host process/Function
 * are UNREACHABLE and no sentinel secret crosses, while legitimate
 * programs, tool round-trips, timers and timeouts still work.
 * Never starts a server: execute() spawns only the disposable executor.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { execute } from '../core.mjs';
import { scrubEnv, runConfined, confinementProbe } from '../confined.mjs';

// Sentinels: if any of these strings appears in a program result, the
// gateway realm leaked. They are test values, not real credentials.
process.env.SA_SENTINEL_API_KEY = 'sa-sentinel-key-DO-NOT-LEAK';
process.env.SA_SENTINEL_SESSION_SECRET = 'sa-sentinel-session-DO-NOT-LEAK';

const ESCAPE_PAYLOAD = [
  'const out = [];',
  'const grab = (label, fn) => { try { const v = fn(); out.push(label + "=" + (v === undefined ? "undefined" : JSON.stringify(v))); } catch (e) { out.push(label + "=THREW:" + ((e && e.message) || e)); } };',
  'grab("callCtor", () => codemode.call.constructor.constructor("return process")().pid);',
  'grab("bufferCtor", () => Buffer.from("x").constructor.constructor("return process")().pid);',
  'grab("consoleCtor", () => console.log.constructor.constructor("return process")().pid);',
  'grab("timerCtor", () => setTimeout.constructor.constructor("return process")().pid);',
  'grab("jsonCtor", () => JSON.stringify.constructor.constructor("return process")().pid);',
  'grab("urlCtor", () => new URL("https://x/").constructor.constructor("return process")().pid);',
  'grab("directProcess", () => process.pid);',
  'grab("envLeak", () => codemode.call.constructor.constructor("return process.env.SA_SENTINEL_API_KEY")());',
  'grab("requireLeak", () => codemode.call.constructor.constructor("return require")());',
  'return out.join("|");',
].join('\n');

test('P1 audit escape: host process/Function UNREACHABLE from execute()', async () => {
  const res = await execute(ESCAPE_PAYLOAD, 20000);
  assert.equal(res.ok, true);
  const routes = res.result.split('|');
  assert.equal(routes.length, 9);
  for (const route of routes) {
    assert.match(route, /=THREW:/, 'escape route succeeded: ' + route);
  }
  assert.ok(!res.result.includes(String(process.pid)), 'gateway pid leaked');
  assert.ok(!res.result.includes('sa-sentinel'), 'sentinel secret leaked');
  assert.ok(!res.logs.join('\n').includes('sa-sentinel'), 'sentinel in logs');
});

test('confinement mode: bwrap jail when available, child-only otherwise', async () => {
  const probe = await confinementProbe();
  assert.ok(probe.mode === 'bwrap' || probe.mode === 'child');
});

test('scrubEnv: allowlist strips API keys, tokens, session secrets', () => {
  const dirty = {
    PATH: '/usr/bin', HOME: '/home/x', LANG: 'C.UTF-8',
    API_KEY: 'a', OPENAI_API_KEY: 'b', SESSION_SECRET: 'c', GH_TOKEN: 'd',
    AWS_SECRET_ACCESS_KEY: 'e', NODE_OPTIONS: '--require /evil.js',
    CODEMODE_GATEWAY_TOKEN: 'f', DATABASE_URL: 'postgres://u:p@h/db',
  };
  const clean = scrubEnv(dirty);
  for (const k of Object.keys(clean)) {
    assert.ok(!/KEY|TOKEN|SECRET|PASSWORD|SESSION|CREDENTIAL|AUTH|COOKIE/i.test(k), 'secret-shaped key survived: ' + k);
  }
  assert.equal(clean.NODE_OPTIONS, undefined);
  assert.equal(clean.DATABASE_URL, undefined);
  assert.equal(clean.PATH, '/usr/bin:/bin');
  assert.equal(clean.HOME, '/tmp');
  assert.equal(clean.LANG, 'C.UTF-8');
});

const stubHandlers = (calls) => ({
  call: async (name, args) => {
    calls.push(name);
    if (name === 'srv.boom') throw new Error('upstream boom');
    return { name, args, marker: 'roundtrip-ok' };
  },
  search: () => [],
  describe: (name) => ({ tool: name }),
  tools: () => ['srv.ok', 'srv.boom'],
});
const STUB_CATALOG = { srv: { ok: 'srv.ok', boom: 'srv.boom' } };

test('tool round-trip: args and results cross as JSON only', async () => {
  const calls = [];
  const out = await runConfined({
    code: 'const r = await srv.ok({ a: 1 }); return r.marker + ":" + r.args.a + ":" + r.name;',
    timeoutMs: 15000, catalog: STUB_CATALOG, handlers: stubHandlers(calls),
  });
  assert.equal(out.result, 'roundtrip-ok:1:srv.ok');
  assert.deepEqual(calls, ['srv.ok']);
});

test('P1 error path: a tool failure is catchable but context-native', async () => {
  const calls = [];
  await assert.rejects(runConfined({
    code: 'try { await srv.boom({}); return "no-error"; } catch (e) { return e.constructor.constructor("return process")().pid; }',
    timeoutMs: 15000, catalog: STUB_CATALOG, handlers: stubHandlers(calls),
  }), (e) => {
    assert.match(e.message, /Code generation from strings/);
    assert.ok(!e.message.includes(String(process.pid)));
    return true;
  });
});

test('tool refusal text survives as a context-native Error message', async () => {
  const calls = [];
  const out = await runConfined({
    code: 'try { await srv.boom({}); return "no-error"; } catch (e) { return "caught:" + e.message; }',
    timeoutMs: 15000, catalog: STUB_CATALOG, handlers: stubHandlers(calls),
  });
  assert.equal(out.result, 'caught:upstream boom');
});

test('wall-clock timeout: a hanging program is killed', async () => {
  await assert.rejects(
    execute('await new Promise(r => setTimeout(r, 30000)); return 1', 1500),
    /timed out/,
  );
});

test('legitimate program with timer still works', async () => {
  const res = await execute('await new Promise(r => setTimeout(r, 50)); return 6 * 7', 15000);
  assert.equal(res.ok, true);
  assert.equal(res.result, '42');
});

test('in-context shims: Buffer/URL/TextEncoder behave for common use', async () => {
  const res = await execute(
    'const b = Buffer.from("hello"); const u = new URL("https://example.com:8443/p?q=1#h"); const t = new TextEncoder().encode("hi"); return [b.toString("base64"), u.hostname, u.port, u.pathname, t.length].join("|");',
    15000,
  );
  assert.equal(res.ok, true);
  assert.equal(res.result, 'aGVsbG8=|example.com|8443|/p|2');
});
