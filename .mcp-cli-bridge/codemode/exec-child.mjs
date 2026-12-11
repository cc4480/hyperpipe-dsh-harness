/**
 * exec-child.mjs — confined executor for codemode execute (audit P1).
 *
 * Disposable child process: scrubbed env, bwrap jail when available, and a
 * JSON-lines IPC channel as the ONLY bridge to the gateway. The program runs
 * in a vm context that holds NO host objects: bridge functions are compiled
 * in-context, arguments/results cross as JSON strings, and failures are
 * re-thrown as context-native Errors. A vm bug lands in this jailed,
 * secret-free child — never in the gateway process.
 *
 * Protocol (one JSON object per line):
 *   stdin  {t:"init", code, timeoutMs, syncSliceMs, catalog:{srv:{alias:full}}}
 *   stdout {t:"req", id, kind:"call"|"search"|"describe"|"tools", payloadJson}
 *   stdin  {t:"reply", id, ok, valueJson?, error?}
 *   stdout {t:"done", ok, result?, error?, logs, ms}
 */
import vm from "node:vm";
import readline from "node:readline";

const MAX_LOG_LINES = 200;
const MAX_LOG_CHARS = 500;
const MAX_RESULT_CHARS = 1024 * 1024; // the gateway truncates to its own cap
const MAX_TIMERS = 1000;
const MAX_TIMER_MS = 60000;

const send = (obj) => { process.stdout.write(JSON.stringify(obj) + "\n"); };

let nextId = 1;
const pending = new Map();
let finished = false;

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
let initResolve;
const initPromise = new Promise((resolve) => { initResolve = resolve; });
rl.on("line", (line) => {
  let msg;
  try { msg = JSON.parse(line); } catch { return; }
  if (msg && msg.t === "init") { initResolve(msg); return; }
  if (msg && msg.t === "reply") {
    const settle = pending.get(msg.id);
    if (settle) { pending.delete(msg.id); settle(msg); }
  }
});
rl.on("close", () => { if (!finished) process.exit(0); }); // gateway gone: die with it

// Child-host bridge. Never exposed to the program: it is a closure parameter
// of the in-context factory, and it only ever returns JSON strings.
const hostInvoke = (kind, payloadJson) => new Promise((resolve) => {
  const id = nextId++;
  pending.set(id, (reply) => resolve(JSON.stringify(reply)));
  send({ t: "req", id, kind, payloadJson });
});
const hostTimer = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });

const BOOTSTRAP = `(function (hostInvoke, hostTimer, catalogJson) {
  'use strict';
  const catalog = JSON.parse(catalogJson);
  const logs = [];
  const logLine = (...a) => { if (logs.length < ${MAX_LOG_LINES}) logs.push(a.map(String).join(' ').slice(0, ${MAX_LOG_CHARS})); };
  const consoleObj = Object.freeze({ log: logLine, error: logLine, warn: logLine, info: logLine, debug: logLine });

  const invoke = async (kind, payload) => {
    const raw = await hostInvoke(kind, JSON.stringify(payload === undefined ? null : payload));
    const env = JSON.parse(raw);
    if (!env.ok) throw new Error(env.error || 'tool call failed');
    return env.valueJson == null ? null : JSON.parse(env.valueJson);
  };

  const codemode = Object.freeze({
    call: (name, args) => invoke('call', { name: String(name), args: args === undefined ? {} : args }),
    search: (query, limit) => invoke('search', { query: String(query == null ? '' : query), limit: limit }),
    describe: (name) => invoke('describe', { name: String(name) }),
    tools: () => invoke('tools', {}),
  });

  const namespaces = {};
  for (const server of Object.keys(catalog)) {
    const ns = {};
    for (const alias of Object.keys(catalog[server])) {
      const full = catalog[server][alias];
      ns[alias] = (args) => invoke('call', { name: full, args: args === undefined ? {} : args });
    }
    namespaces[server] = Object.freeze(ns);
  }

  // Timers: the host scheduler is a closure parameter, never a global, and
  // its promise is consumed inside the closure — the program only ever sees
  // context-native functions and a numeric id.
  let timerSeq = 0;
  const timers = new Map();
  const setTimeoutFn = (fn, ms, ...args) => {
    if (typeof fn !== 'function') throw new TypeError('setTimeout requires a function');
    if (timers.size >= ${MAX_TIMERS}) throw new Error('too many pending timers');
    const id = ++timerSeq;
    const delay = Math.max(0, Math.min(Number(ms) || 0, ${MAX_TIMER_MS}));
    timers.set(id, { fn, args, cancelled: false });
    hostTimer(delay).then(() => {
      const t = timers.get(id);
      timers.delete(id);
      if (t && !t.cancelled) { try { t.fn(...t.args); } catch (e) { logLine('timer error:', (e && e.message) || e); } }
    });
    return id;
  };
  const clearTimeoutFn = (id) => { const t = timers.get(id); if (t) t.cancelled = true; timers.delete(id); };

  // ---- in-context shims: no host Buffer/URL/TextEncoder enters the vm ----
  class TextEncoderShim {
    get encoding() { return 'utf-8'; }
    encode(s) {
      s = String(s);
      const out = [];
      for (let i = 0; i < s.length; i++) {
        const c = s.codePointAt(i);
        if (c > 0xffff) i++;
        if (c < 0x80) out.push(c);
        else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 63));
        else if (c < 0x10000) out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
        else out.push(0xf0 | (c >> 18), 0x80 | ((c >> 12) & 63), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
      }
      return new Uint8Array(out);
    }
  }
  class TextDecoderShim {
    get encoding() { return 'utf-8'; }
    decode(bytes) {
      if (!bytes) return '';
      const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
      let out = '';
      let i = 0;
      while (i < u8.length) {
        const b = u8[i];
        let cp, n;
        if (b < 0x80) { cp = b; n = 0; }
        else if ((b & 0xe0) === 0xc0) { cp = b & 31; n = 1; }
        else if ((b & 0xf0) === 0xe0) { cp = b & 15; n = 2; }
        else if ((b & 0xf8) === 0xf0) { cp = b & 7; n = 3; }
        else { cp = 0xfffd; n = 0; }
        i++;
        for (let k = 0; k < n && i < u8.length; k++, i++) cp = (cp << 6) | (u8[i] & 63);
        out += String.fromCodePoint(cp);
      }
      return out;
    }
  }
  const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  const bytesToB64 = (u8) => {
    let out = '';
    for (let i = 0; i < u8.length; i += 3) {
      const b0 = u8[i], b1 = u8[i + 1], b2 = u8[i + 2];
      out += B64[b0 >> 2];
      out += B64[((b0 & 3) << 4) | ((b1 || 0) >> 4)];
      out += b1 === undefined ? '=' : B64[((b1 & 15) << 2) | ((b2 || 0) >> 6)];
      out += b2 === undefined ? '=' : B64[b2 & 63];
    }
    return out;
  };
  const b64ToBytes = (s) => {
    const clean = String(s).replace(/[^A-Za-z0-9+/]/g, '');
    const out = [];
    for (let i = 0; i < clean.length; i += 4) {
      const c0 = B64.indexOf(clean[i]);
      const c1 = B64.indexOf(clean[i + 1]);
      const c2 = clean[i + 2] === undefined ? -1 : B64.indexOf(clean[i + 2]);
      const c3 = clean[i + 3] === undefined ? -1 : B64.indexOf(clean[i + 3]);
      out.push((c0 << 2) | (c1 >> 4));
      if (c2 >= 0) out.push(((c1 & 15) << 4) | (c2 >> 2));
      if (c3 >= 0) out.push(((c2 & 3) << 6) | c3);
    }
    return new Uint8Array(out);
  };
  const hexToBytes = (s) => {
    const clean = String(s).replace(/[^0-9a-fA-F]/g, '');
    const out = new Uint8Array(Math.floor(clean.length / 2));
    for (let i = 0; i < out.length; i++) out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
    return out;
  };
  const makeBuf = (u8) => {
    u8.__isBuf = true;
    u8.toString = (enc) => {
      const e = String(enc || 'utf8').toLowerCase();
      if (e === 'utf8' || e === 'utf-8') return new TextDecoderShim().decode(u8);
      if (e === 'base64') return bytesToB64(u8);
      if (e === 'hex') return Array.from(u8, (b) => b.toString(16).padStart(2, '0')).join('');
      if (e === 'latin1' || e === 'binary') return Array.from(u8, (b) => String.fromCharCode(b)).join('');
      throw new TypeError('Buffer.toString: unknown encoding ' + e);
    };
    return u8;
  };
  const BufferShim = Object.freeze({
    from: (data, enc) => {
      if (typeof data === 'string') {
        const e = String(enc || 'utf8').toLowerCase();
        if (e === 'base64') return makeBuf(b64ToBytes(data));
        if (e === 'hex') return makeBuf(hexToBytes(data));
        if (e === 'latin1' || e === 'binary') { const u = new Uint8Array(data.length); for (let i = 0; i < data.length; i++) u[i] = data.charCodeAt(i) & 255; return makeBuf(u); }
        return makeBuf(new TextEncoderShim().encode(data));
      }
      if (data instanceof Uint8Array) return makeBuf(new Uint8Array(data));
      if (Array.isArray(data)) return makeBuf(new Uint8Array(data));
      throw new TypeError('Buffer.from: unsupported input');
    },
    alloc: (n) => makeBuf(new Uint8Array(Number(n) || 0)),
    concat: (list) => { const total = list.reduce((a, b) => a + b.length, 0); const u = new Uint8Array(total); let o = 0; for (const b of list) { u.set(b, o); o += b.length; } return makeBuf(u); },
    isBuffer: (x) => Boolean(x && x.__isBuf === true),
    byteLength: (s, enc) => BufferShim.from(s, enc).length,
  });
  class URLSearchParamsShim {
    constructor(init) {
      this._p = [];
      const s = typeof init === 'string' ? init.replace(/^\\?/, '') : '';
      if (s) for (const pair of s.split('&')) {
        if (!pair) continue;
        const eq = pair.indexOf('=');
        const k = eq < 0 ? pair : pair.slice(0, eq);
        const v = eq < 0 ? '' : pair.slice(eq + 1);
        this._p.push([decodeURIComponent(k.replace(/\\+/g, ' ')), decodeURIComponent(v.replace(/\\+/g, ' '))]);
      }
    }
    get(k) { const hit = this._p.find((p) => p[0] === k); return hit ? hit[1] : null; }
    getAll(k) { return this._p.filter((p) => p[0] === k).map((p) => p[1]); }
    has(k) { return this._p.some((p) => p[0] === k); }
    toString() { return this._p.map((p) => encodeURIComponent(p[0]) + '=' + encodeURIComponent(p[1])).join('&'); }
  }
  // Minimal URL shim: parses the common absolute forms. Not a full WHATWG
  // implementation — programs needing exotic URL semantics should shape
  // strings themselves.
  class URLShim {
    constructor(href, base) {
      let s = String(href);
      if (base !== undefined && !/^[A-Za-z][A-Za-z0-9+.-]*:/.test(s)) {
        const b = new URLShim(base);
        s = b.protocol + '//' + b.host + (s.startsWith('/') ? s : '/' + s);
      }
      const m = /^([A-Za-z][A-Za-z0-9+.-]*:)(\\/\\/([^/?#]*))?([^?#]*)(\\?[^#]*)?(#.*)?$/.exec(s);
      if (!m) throw new TypeError('Invalid URL: ' + s);
      this.protocol = m[1];
      const authority = m[3] || '';
      const at = authority.lastIndexOf('@');
      const hostPart = at >= 0 ? authority.slice(at + 1) : authority;
      const pm = /^(.*):(\\d+)$/.exec(hostPart);
      this.hostname = (pm ? pm[1] : hostPart).toLowerCase();
      this.port = pm ? pm[2] : '';
      this.host = this.port ? this.hostname + ':' + this.port : this.hostname;
      this.pathname = m[4] || '/';
      this.search = m[5] || '';
      this.hash = m[6] || '';
      this.origin = this.protocol + '//' + this.host;
      this.href = this.toString();
    }
    toString() { return this.protocol + '//' + this.host + this.pathname + this.search + this.hash; }
    get searchParams() { return new URLSearchParamsShim(this.search); }
  }

  return { codemode, namespaces, console: consoleObj, logs, setTimeout: setTimeoutFn, clearTimeout: clearTimeoutFn, TextEncoder: TextEncoderShim, TextDecoder: TextDecoderShim, Buffer: BufferShim, URL: URLShim, URLSearchParams: URLSearchParamsShim };
})`;

const finish = (payload) => {
  if (finished) return;
  finished = true;
  send(payload);
  process.exit(0);
};

process.on("uncaughtException", (e) => finish({ t: "done", ok: false, error: String((e && e.message) || e).slice(0, 500), logs: [], ms: 0 }));

const init = await initPromise;
const started = Date.now();
const timeoutMs = Math.max(1, Number(init.timeoutMs) || 60000);
const syncSliceMs = Math.max(1, Number(init.syncSliceMs) || 5000);
const code = String(init.code ?? "");
const catalog = init.catalog && typeof init.catalog === "object" ? init.catalog : {};

const context = vm.createContext(Object.create(null), {
  name: "codemode-exec",
  codeGeneration: { strings: false, wasm: false },
});
const factory = new vm.Script(BOOTSTRAP, { filename: "exec-bootstrap.js" }).runInContext(context);
const api = factory(hostInvoke, hostTimer, JSON.stringify(catalog));
context.codemode = api.codemode;
context.console = api.console;
context.setTimeout = api.setTimeout;
context.clearTimeout = api.clearTimeout;
context.TextEncoder = api.TextEncoder;
context.TextDecoder = api.TextDecoder;
context.Buffer = api.Buffer;
context.URL = api.URL;
context.URLSearchParams = api.URLSearchParams;
for (const [name, ns] of Object.entries(api.namespaces)) {
  if (/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(name)) context[name] = ns;
}

const wallTimer = setTimeout(() => finish({
  t: "done", ok: false, error: "execution timed out after " + timeoutMs + "ms",
  logs: api.logs.slice(0, MAX_LOG_LINES), ms: Date.now() - started,
}), timeoutMs);

try {
  const wrapped = "(async () => {\n" + code + "\n})()";
  const execution = new vm.Script(wrapped, { filename: "program.js" }).runInContext(context, { timeout: syncSliceMs });
  const value = await execution;
  clearTimeout(wallTimer);
  let rendered;
  try { rendered = typeof value === "string" ? value : JSON.stringify(value === undefined ? null : value, null, 2); }
  catch { rendered = String(value); }
  if (rendered.length > MAX_RESULT_CHARS) rendered = rendered.slice(0, MAX_RESULT_CHARS) + "\n--- TRUNCATED (" + rendered.length + " chars) ---";
  finish({ t: "done", ok: true, result: rendered, logs: api.logs.slice(0, MAX_LOG_LINES), ms: Date.now() - started });
} catch (e) {
  clearTimeout(wallTimer);
  finish({ t: "done", ok: false, error: String((e && e.message) || e).slice(0, 500), logs: api.logs.slice(0, MAX_LOG_LINES), ms: Date.now() - started });
}
