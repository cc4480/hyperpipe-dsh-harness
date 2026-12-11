// sandbox.mjs — run a model-written program with ONLY the allowed tools
// injected as typed async functions. No require, no process, no fetch,
// no fs. Fail-closed: touching a tool outside the allowed set throws.
//
// Isolation model (important): node:vm is NOT a security boundary. The previous
// version handed host-realm functions straight to the context, which let a
// program reach the outer Function constructor through `.constructor` and
// obtain `process`/`fs`. This version never places a host object in the
// context: the tool bridge is compiled inside the context, arguments cross as
// JSON strings, and results are JSON.parse'd in-context. That closes the
// confirmed escape. Tool failures cross the same way (audit P4): hostInvoke
// catches everything and returns a JSON error envelope, so a program can never
// catch a host-realm Error and climb .constructor.constructor to the host
// Function. It does not make vm a sandbox for hostile code — run untrusted
// models in a separate process with OS-level confinement.
import vm from 'node:vm';
import { sha256 } from './audit.mjs';

export const RESULT_CAP = 40_000; // Carlos's 10k-token slice rule (~4 chars/token)
const TIMEOUT_MS = 30_000;
const MAX_PROGRAM_BYTES = 256 * 1024;
const IDENT_SAFE = /^[A-Za-z_$][A-Za-z0-9_$]*$/;

// Compiled inside the vm context. `hostInvoke` is a closure parameter, never a
// global, so program code cannot reach it — and every value it returns is a
// primitive JSON string that the context parses itself.
const BOOTSTRAP = `(function (hostInvoke, upstreamNames, nativeNames) {
  'use strict';
  const toolFns = Object.create(null);
  const invoke = async (name, args) => {
    const raw = await hostInvoke(name, JSON.stringify(args === undefined ? {} : args));
    const env = JSON.parse(raw);
    if (!env.ok) throw new Error(env.error || 'tool call failed');
    return env.valueJson == null ? null : JSON.parse(env.valueJson);
  };
  for (const name of upstreamNames) toolFns[name] = (args) => invoke(name, args);
  // Native entries are lazy: a 5,000-binary catalog must not become 5,000
  // closures (or globals) on every program. tools["name"] resolves on first
  // use, and tools.run(name, argv) is the single explicit entry.
  const nativeSet = new Set(nativeNames);
  const nativeFns = Object.create(null);
  const nativeFn = (name) => {
    let fn = nativeFns[name];
    if (!fn) {
      fn = (arg) => invoke(name, arg === undefined ? [] : arg);
      nativeFns[name] = fn;
    }
    return fn;
  };
  const run = (name, arg) => invoke(String(name),
    nativeSet.has(String(name)) && arg === undefined ? [] : arg);
  const tools = new Proxy(toolFns, {
    get(target, prop) {
      if (typeof prop !== 'string') return target[prop];
      if (prop === 'run') return run;
      if (prop in target) return target[prop];
      if (nativeSet.has(prop)) return nativeFn(prop);
      throw new Error('ToolNotAllowed: "' + prop + '" is not callable here.');
    },
  });
  const globals = Object.create(null);
  for (const name of Object.keys(toolFns)) {
    if (/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(name)) globals[name] = toolFns[name];
  }
  globals.run = run;
  const logs = [];
  const consoleObj = Object.freeze({
    log: (...a) => { if (logs.length < 200) logs.push(a.map(String).join(' ').slice(0, 500)); },
  });
  return { tools, globals, console: consoleObj, logs };
})`;

export class Sandbox {
  constructor({ upstream, nativeRunner = null, allowedTools, audit }) {
    this.upstream = upstream;
    this.nativeRunner = nativeRunner;
    this.allowed = new Set(allowedTools);
    this.audit = audit;
  }

  async execute(program) {
    const started = Date.now();
    const source = String(program ?? '');
    const programHash = sha256(source);
    const calls = [];
    let resultText = '';
    let ok = false;
    let error = null;
    let logs = [];

    const entry = {
      event: 'execute',
      phase: 'start',
      program_sha256: programHash,
      program_bytes: Buffer.byteLength(source),
    };
    const startReceipt = this.audit.append(entry);

    try {
      if (Buffer.byteLength(source) > MAX_PROGRAM_BYTES) {
        throw new Error(`ProgramTooLarge: ${Buffer.byteLength(source)} bytes > ${MAX_PROGRAM_BYTES}`);
      }
      const nativeNames = this.nativeRunner ? this.nativeRunner.names() : [];
      // Audit P4: hostInvoke must never throw a host-realm object into the
      // context — a catchable host Error hands the program the host Function
      // via .constructor.constructor. Every outcome crosses as a JSON string;
      // the in-context invoke re-throws failures as context-native Errors.
      const hostInvoke = async (name, argsJson) => {
        try {
          const callable = this.allowed.has(name) || (this.nativeRunner && this.nativeRunner.has(name));
          if (!callable) throw new Error(`ToolNotAllowed: "${name}" is not callable here`);
          calls.push(name);
          const args = argsJson ? JSON.parse(argsJson) : {};
          const value = this.nativeRunner && this.nativeRunner.has(name) && !this.allowed.has(name)
            ? await this.nativeRunner.run(name, args)
            : await this.upstream.callTool(name, args);
          return JSON.stringify({ ok: true, valueJson: JSON.stringify(value ?? null) });
        } catch (e) {
          return JSON.stringify({ ok: false, error: String(e?.message ?? e).slice(0, 500) });
        }
      };

      const context = vm.createContext(Object.create(null), {
        name: 'parrot-sandbox',
        codeGeneration: { strings: false, wasm: false },
      });
      const factory = new vm.Script(BOOTSTRAP, { filename: 'bootstrap.js' }).runInContext(context);
      const api = factory(hostInvoke, [...this.allowed], nativeNames);
      context.tools = api.tools;
      context.console = api.console;
      for (const [name, fn] of Object.entries(api.globals)) {
        if (IDENT_SAFE.test(name)) context[name] = fn;
      }

      // The program's last expression / return value is the ONLY thing that
      // comes back to the model. Programs run as an async function body.
      const wrapped = `(async () => {\n${source}\n})()`;
      const script = new vm.Script(wrapped, { filename: 'program.js' });
      const execution = script.runInContext(context, { timeout: TIMEOUT_MS });
      // The synchronous timeout above does not cover awaits; this bounds the
      // wall clock for programs that await. A tight `await` loop can still
      // starve timers — that needs process-level isolation, not this race.
      const value = await Promise.race([
        execution,
        new Promise((_, reject) => {
          const t = setTimeout(() => reject(new Error(`Timeout: program exceeded ${TIMEOUT_MS}ms`)), TIMEOUT_MS);
          if (typeof t.unref === 'function') t.unref();
        }),
      ]);
      resultText = typeof value === 'string' ? value : JSON.stringify(value ?? null, null, 2);
      if (resultText.length > RESULT_CAP) {
        resultText =
          resultText.slice(0, RESULT_CAP) +
          `\n…[truncated: result capped at ${RESULT_CAP} chars by the 10k-token slice rule]`;
      }
      logs = Array.isArray(api.logs) ? api.logs.slice(0, 50) : [];
      ok = true;
    } catch (e) {
      error = String(e?.message ?? e).slice(0, 500);
    }
    const receipt = this.audit.append({
      event: 'execute',
      phase: 'end',
      start_seq: startReceipt.seq,
      program_sha256: programHash,
      program_bytes: Buffer.byteLength(source),
      tools_called: calls.filter((c) => !c.startsWith('__')),
      tool_call_count: calls.filter((c) => !c.startsWith('__')).length,
      console_lines: logs.length,
      result_chars: resultText.length,
      ok,
      error,
      duration_ms: Date.now() - started,
    });
    return { ok, result: ok ? resultText : null, error, audit: receipt };
  }
}
