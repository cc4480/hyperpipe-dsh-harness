/**
 * Parrot sandbox error-path + exec-escape regression (audit P4/P1, 2026-12-11).
 * Run: node --test parrot/node-kit/gateway/test/sandbox-escape.test.mjs
 *
 * P4 repro: hostInvoke threw host-realm Errors into the vm; a program could
 * catch one and climb e.constructor.constructor to the host Function/process.
 * Asserts errors are context-native and the host realm is UNREACHABLE.
 * P1: the native runner must refuse exec-capable arguments before spawn.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Sandbox } from '../sandbox.mjs';
import { NativeRunner, scrubToolEnv } from '../native.mjs';
import { execEscape } from '../exec-escape.mjs';

const fakeAudit = () => {
  const events = [];
  return { events, append: (e) => { const full = { seq: events.length + 1, ...e }; events.push(full); return full; } };
};
const throwingUpstream = () => ({ callTool: async () => { throw new Error('upstream boom'); } });

const CATCH_CTOR_ESCAPE =
  'try { await tools.read_file({ path: "x" }); return "no-error"; } ' +
  'catch (e) { return e.constructor.constructor("return process")().version + " pid=" + e.constructor.constructor("return process")().pid; }';

test('P4: a caught tool error cannot reach the host Function/process', async () => {
  const sandbox = new Sandbox({ upstream: throwingUpstream(), allowedTools: ['read_file'], audit: fakeAudit() });
  const out = await sandbox.execute(CATCH_CTOR_ESCAPE);
  assert.equal(out.ok, false);
  assert.equal(out.result, null);
  assert.match(out.error, /Code generation from strings/);
  assert.ok(!String(out.error).includes('pid='), 'host process details leaked');
});

test('P4: a caught tool error cannot read host env', async () => {
  const sandbox = new Sandbox({ upstream: throwingUpstream(), allowedTools: ['read_file'], audit: fakeAudit() });
  const out = await sandbox.execute(
    'try { await tools.read_file({}); return "no-error"; } catch (e) { return JSON.stringify(e.constructor.constructor("return process.env")()); }',
  );
  assert.equal(out.ok, false);
  assert.equal(out.result, null);
});

test('P4: native runner failures are context-native too', async () => {
  const nativeRunner = { has: () => true, names: () => ['yt-dlp'], run: async () => { throw new Error('native boom'); } };
  const sandbox = new Sandbox({ upstream: throwingUpstream(), nativeRunner, allowedTools: [], audit: fakeAudit() });
  const out = await sandbox.execute(
    'try { await tools.run("yt-dlp", []); return "no-error"; } catch (e) { return e.constructor.constructor("return process")().pid; }',
  );
  assert.equal(out.ok, false);
  assert.match(out.error, /Code generation from strings/);
});

test('P4: error text still reaches the program as a context Error message', async () => {
  const sandbox = new Sandbox({ upstream: throwingUpstream(), allowedTools: ['read_file'], audit: fakeAudit() });
  const out = await sandbox.execute(
    'try { await tools.read_file({}); return "no-error"; } catch (e) { return "caught:" + e.message; }',
  );
  assert.equal(out.ok, true);
  assert.equal(out.result, 'caught:upstream boom');
});

test('legitimate tool calls still round-trip', async () => {
  const upstream = { callTool: async (name, args) => ({ tool: name, args }) };
  const sandbox = new Sandbox({ upstream, allowedTools: ['read_file'], audit: fakeAudit() });
  const out = await sandbox.execute('const r = await tools.read_file({ path: "/a" }); return r.tool + ":" + r.args.path;');
  assert.equal(out.ok, true);
  assert.equal(out.result, 'read_file:/a');
});

// ---- exec-escape gate on the native runner (audit P1) ----

const NATIVE_CATALOG = ['yt-dlp', 'sqlmap', 'gh', 'nmap', 'soffice', 'convert', 'ffmpeg'].map((name) => ({
  name, path: '/nonexistent-bin/' + name, category: 'general', risk: 'standard', tier: 'local',
}));
const runner = () => new NativeRunner({ catalog: NATIVE_CATALOG, audit: fakeAudit(), engagementsFile: '', enableDestructive: false });

const DENY_CASES = [
  ['yt-dlp', ['--exec', 'rm -rf /', 'http://x/'], /executes arbitrary code/],
  ['yt-dlp', ['--exec=chmod 777 x', 'http://x/'], /executes arbitrary code/],
  ['sqlmap', ['-u', 'http://lab/', '--os-shell'], /executes arbitrary code/],
  ['sqlmap', ['-u', 'http://lab/', '--eval=1+1'], /executes arbitrary code/],
  ['sqlmap', ['-u', 'http://lab/', '--file-read=/etc/passwd'], /executes arbitrary code/],
  ['gh', ['alias', 'set', 'x', '!sh -c id'], /shell commands/],
  ['gh', ['api', '/user/keys'], /shell commands|token/],
  ['gh', ['extension', 'install', 'x'], /shell commands/],
  ['nmap', ['--interactive'], /executes arbitrary code/],
  ['nmap', ['--script', '/tmp/evil.nse', '10.0.0.5'], /arbitrary Lua/],
  ['soffice', ['--headless', '--convert-to', 'pdf', 'x.docm'], /macros/],
  ['convert', ['|evil:o.png', 'o.png'], /external handlers/],
];

for (const [name, argv, reason] of DENY_CASES) {
  test('exec-escape denied before spawn: ' + name + ' ' + argv.join(' '), async () => {
    await assert.rejects(runner().run(name, argv), (e) => {
      assert.match(e.message, /ScopeGate: refused:/);
      assert.match(e.message, reason);
      assert.ok(!/NativeToolMissing/.test(e.message), 'gate ran after the spawn check');
      return true;
    });
  });
}

// Benign cases must also satisfy the pre-existing target gate: active tools
// need a self/engagement target, and relative filenames parse as hostnames,
// so file args use absolute paths (isPath skips them).
const ALLOW_CASES = [
  ['yt-dlp', ['--version']],
  ['gh', ['repo', 'list']],
  ['nmap', ['-p', '80,443', '127.0.0.1']],
  ['convert', ['/tmp/in.png', '-resize', '50%', '/tmp/out.png']],
  ['ffmpeg', ['-i', '/tmp/a.mp4', '/tmp/b.mp3']],
];

for (const [name, argv] of ALLOW_CASES) {
  test('benign args pass the gate: ' + name + ' ' + argv.join(' '), async () => {
    // Binary is absent on purpose: NativeToolMissing proves the gate allowed
    // the call all the way to the spawn check.
    await assert.rejects(runner().run(name, argv), /NativeToolMissing/);
  });
}

test('execEscape unit: flags refused, benign args pass', () => {
  assert.match(execEscape('yt-dlp', { args: ['--exec', 'id'] }), /executes arbitrary code/);
  assert.equal(execEscape('ffmpeg', { args: ['-i', 'a.mp4', 'b.mp3'] }), null);
});

test('scrubToolEnv: gateway credentials never reach spawned binaries', () => {
  const clean = scrubToolEnv({
    PATH: '/usr/bin', HOME: '/home/x', LANG: 'C',
    GH_TOKEN: 't', CODEMODE_GATEWAY_TOKEN: 't', SESSION_SECRET: 's',
    OPENAI_API_KEY: 'k', AWS_SECRET_ACCESS_KEY: 'k', DB_PASSWORD: 'p',
  });
  assert.deepEqual(Object.keys(clean).sort(), ['HOME', 'LANG', 'PATH']);
});
