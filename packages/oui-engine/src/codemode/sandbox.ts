import variant from "@jitl/quickjs-singlefile-mjs-release-asyncify";
import {
  newQuickJSAsyncWASMModuleFromVariant,
  QuickJSWASMModule,
  type QuickJSContext,
  type QuickJSDeferredPromise,
  type QuickJSHandle,
} from "quickjs-emscripten-core";
import type { Limits } from "./limits";

export type SandboxOptions = Limits & {
  /** Namespace name to the tool names in it; `ns.tool` calls `callTool("ns.tool", args)`. */
  namespaces: Record<string, string[]>;
  callTool(path: string, args: unknown): Promise<unknown>;
  search(q: string, limit?: number): unknown;
  describe(p: string): unknown;
};

export type SandboxOutcome =
  | { status: "ok"; value: unknown; logs: string[] }
  | { status: "error" | "timeout" | "limit"; error: string; logs: string[] };

/**
 * QuickJS's own stack limit. Model code gets about 1,300 plain JS frames. Some native paths
 * (deeply nested JSON.stringify, for example) can still exhaust the host stack before QuickJS
 * notices; that host RangeError is caught below and ends the run as "limit".
 */
const MAX_STACK_BYTES = 256 * 1024;
const LOGS_TRUNCATED = "[logs truncated]";

/**
 * Runs inside the sandbox before the model's code. It receives the host bridge functions as
 * arguments, so they live only in this closure and never appear on the global object. Every
 * value crossing the boundary is a JSON string, made with JSON functions captured here before
 * the model's code can replace them. It returns helpers the host uses after the run.
 */
const PRELUDE = `(function (hostCall, hostSearch, hostDescribe, hostLog, namespacesJson, maxChars) {
  "use strict";
  const stringify = JSON.stringify;
  const parse = JSON.parse;
  const slice = Function.prototype.call.bind(String.prototype.slice);
  const toJson = (v) => (v === undefined ? undefined : stringify(v));
  const fromJson = (t) => (t === undefined ? undefined : parse(t));
  const describeError = (e) => {
    try {
      if (e !== null && typeof e === "object" && typeof e.message === "string") {
        return typeof e.name === "string" && e.name !== "" ? e.name + ": " + e.message : e.message;
      }
      return String(e);
    } catch {
      return "unknown error";
    }
  };
  const format = (args) =>
    args
      .map((a) => {
        if (typeof a === "string") return a;
        if (a instanceof Error) return describeError(a);
        try {
          const j = stringify(a);
          return j === undefined ? String(a) : j;
        } catch {
          return String(a);
        }
      })
      .join(" ");
  const namespaces = parse(namespacesJson);
  for (const ns of Object.keys(namespaces)) {
    const obj = {};
    for (const name of namespaces[ns]) {
      const path = ns + "." + name;
      obj[name] = async (args) => fromJson(await hostCall(path, toJson(args)));
    }
    globalThis[ns] = obj;
  }
  globalThis.search = (query, limit) =>
    fromJson(hostSearch(String(query), limit === undefined ? undefined : Number(limit)));
  globalThis.describe = (path) => fromJson(hostDescribe(String(path)));
  const console = {};
  for (const level of ["log", "info", "warn", "error"]) {
    console[level] = (...args) => {
      hostLog(level, format(args));
    };
  }
  globalThis.console = console;
  return {
    encode(v) {
      const t = toJson(v);
      if (t === undefined) return undefined;
      // One string, so the host reads it without any guest-side conversion: "T" or "F"
      // (truncated or not), then the JSON text or its first maxChars characters.
      return t.length > maxChars ? "T" + slice(t, 0, maxChars) : "F" + t;
    },
    describeError,
  };
})`;

/** Raised from a host callback to stop the run; carries the outcome. */
type Stop = { status: "timeout" | "limit" | "error"; error: string };

function messageOf(e: unknown): string {
  return e instanceof Error ? e.message : String(e);
}

function isHostStackOverflow(e: unknown): boolean {
  return e instanceof RangeError && /call stack/i.test(e.message);
}

/**
 * Run one async arrow function expression (already stripped to JavaScript) in a fresh QuickJS
 * instance, and settle its promise. Each run gets its own WebAssembly module, so no state,
 * and no corruption from a failed run, carries over to the next.
 */
export async function runInSandbox(js: string, options: SandboxOptions): Promise<SandboxOutcome> {
  const { timeoutMs, maxCalls, memoryBytes, maxResultChars } = options;
  const module = await newQuickJSAsyncWASMModuleFromVariant(variant);
  const deadline = Date.now() + timeoutMs;
  const logs: string[] = [];
  let logChars = 0;
  let logsTruncated = false;
  let calls = 0;
  /** Set when the run must stop no matter what the guest does next. */
  let stop: Stop | undefined;
  /** Set once the run is over; host callbacks that arrive later do nothing. */
  let finished = false;
  /** Set when a host exception escaped the VM mid-call: its state is unknown, so do not touch it. */
  let corrupted = false;
  const pending = new Set<QuickJSDeferredPromise>();
  let wake: (() => void) | undefined;

  const timeoutStop = (): Stop => ({
    status: "timeout",
    error: `the run exceeded its time limit of ${timeoutMs} ms`,
  });

  // QuickJSAsyncWASMModule.newRuntime (quickjs-emscripten-core 0.32.0) unregisters the runtime's
  // callbacks before it frees the runtime, so freeing a host function during that teardown
  // throws. The base class frees first, then unregisters. Nothing here suspends the VM (host
  // calls settle through deferred promises), so the base runtime serves on the asyncify build.
  const runtime = QuickJSWASMModule.prototype.newRuntime.call(module);
  runtime.setMemoryLimit(memoryBytes);
  runtime.setMaxStackSize(MAX_STACK_BYTES);
  runtime.setInterruptHandler(() => stop !== undefined || Date.now() > deadline);
  const ctx: QuickJSContext = runtime.newContext();

  const owned: QuickJSHandle[] = [];
  const own = (h: QuickJSHandle): QuickJSHandle => {
    owned.push(h);
    return h;
  };

  /** A JSON string handle for a host value, or undefined for undefined. */
  const jsonHandle = (value: unknown): QuickJSHandle => {
    const text = value === undefined ? undefined : JSON.stringify(value);
    return text === undefined ? ctx.undefined : ctx.newString(text);
  };

  /** Logs keep at most maxResultChars characters, then one LOGS_TRUNCATED marker. */
  const pushLog = (line: string) => {
    if (logsTruncated) return;
    const room = maxResultChars - logChars;
    if (line.length > room) {
      if (room > 0) logs.push(line.slice(0, room));
      logs.push(LOGS_TRUNCATED);
      logsTruncated = true;
      return;
    }
    logs.push(line);
    logChars += line.length;
  };

  const settle = (deferred: QuickJSDeferredPromise, ok: boolean, value: unknown) => {
    if (finished) return;
    pending.delete(deferred);
    try {
      let text: string | undefined;
      let failure: unknown = ok ? undefined : value;
      if (ok) {
        try {
          text = value === undefined ? undefined : JSON.stringify(value);
        } catch (e) {
          failure = new Error(`tool result is not JSON: ${messageOf(e)}`);
          ok = false;
        }
      }
      if (ok) {
        const h = text === undefined ? ctx.undefined : ctx.newString(text);
        deferred.resolve(h);
        h.dispose();
      } else {
        const h = ctx.newError({
          name: failure instanceof Error ? failure.name : "Error",
          message: messageOf(failure),
        });
        deferred.reject(h);
        h.dispose();
      }
    } catch (e) {
      if (isHostStackOverflow(e)) corrupted = true;
      stop ??= { status: "error", error: `could not deliver a tool result: ${messageOf(e)}` };
    } finally {
      deferred.dispose();
      wake?.();
    }
  };

  const toolPaths = new Set(
    Object.entries(options.namespaces).flatMap(([ns, names]) => names.map((n) => `${ns}.${n}`)),
  );

  const hostCall = own(
    ctx.newFunction("call", (pathH, argsH) => {
      const path = ctx.typeof(pathH) === "string" ? ctx.getString(pathH) : "";
      if (!toolPaths.has(path)) throw new Error(`unknown tool: ${path}`);
      calls++;
      if (calls > maxCalls) {
        const error = `the run exceeded its limit of ${maxCalls} tool calls`;
        stop ??= { status: "limit", error };
        throw new Error(error);
      }
      const args: unknown =
        argsH === undefined || ctx.typeof(argsH) !== "string"
          ? undefined
          : JSON.parse(ctx.getString(argsH));
      const deferred = ctx.newPromise();
      pending.add(deferred);
      Promise.resolve()
        .then(() => options.callTool(path, args))
        .then(
          (v) => settle(deferred, true, v),
          (e: unknown) => settle(deferred, false, e),
        );
      return deferred.handle;
    }),
  );
  const hostSearch = own(
    ctx.newFunction("search", (queryH, limitH) => {
      const query = ctx.typeof(queryH) === "string" ? ctx.getString(queryH) : "";
      const limit =
        limitH !== undefined && ctx.typeof(limitH) === "number" ? ctx.getNumber(limitH) : undefined;
      return jsonHandle(options.search(query, limit));
    }),
  );
  const hostDescribe = own(
    ctx.newFunction("describe", (pathH) => {
      const path = ctx.typeof(pathH) === "string" ? ctx.getString(pathH) : "";
      return jsonHandle(options.describe(path));
    }),
  );
  const hostLog = own(
    ctx.newFunction("log", (levelH, textH) => {
      const level = ctx.getString(levelH);
      const text = ctx.getString(textH);
      pushLog(level === "log" ? text : `[${level}] ${text}`);
    }),
  );

  let helpers: QuickJSHandle | undefined;
  let encode: QuickJSHandle | undefined;
  let describeError: QuickJSHandle | undefined;
  let promise: QuickJSHandle | undefined;

  /** Describe a guest error value; falls back to a fixed text when the VM cannot. */
  const errorText = (errorH: QuickJSHandle): string => {
    if (describeError) {
      const r = ctx.callFunction(describeError, ctx.undefined, errorH);
      if (r.error) {
        r.error.dispose();
      } else {
        const text = ctx.typeof(r.value) === "string" ? ctx.getString(r.value) : undefined;
        r.value.dispose();
        if (text !== undefined) return text;
      }
    }
    return "unknown error";
  };

  /** Turn a guest failure into an outcome, giving host-side stops priority. */
  const failure = (message: string): Stop => {
    if (stop) return stop;
    if (Date.now() > deadline) return timeoutStop();
    if (/^InternalError: out of memory/.test(message)) {
      return {
        status: "limit",
        error: `the run exceeded its memory limit of ${memoryBytes} bytes`,
      };
    }
    if (/^InternalError: stack overflow/.test(message)) {
      return { status: "limit", error: "the run exceeded its stack limit" };
    }
    return { status: "error", error: message };
  };

  const consumeError = (errorH: QuickJSHandle): Stop => {
    try {
      return failure(errorText(errorH));
    } finally {
      errorH.dispose();
    }
  };

  const outcome = (o: Stop | { status: "ok"; value: unknown }): SandboxOutcome =>
    o.status === "ok"
      ? { status: "ok", value: o.value, logs }
      : { status: o.status, error: o.error, logs };

  try {
    // Install the globals.
    const preludeFn = ctx.unwrapResult(ctx.evalCode(PRELUDE, "prelude.js", { type: "global" }));
    const nsJson = ctx.newString(JSON.stringify(options.namespaces));
    const max = ctx.newNumber(maxResultChars);
    const installed = ctx.callFunction(
      preludeFn,
      ctx.undefined,
      hostCall,
      hostSearch,
      hostDescribe,
      hostLog,
      nsJson,
      max,
    );
    preludeFn.dispose();
    nsJson.dispose();
    max.dispose();
    for (const h of owned.splice(0)) h.dispose();
    if (installed.error) return outcome(consumeError(installed.error));
    helpers = installed.value;
    encode = ctx.getProp(helpers, "encode");
    describeError = ctx.getProp(helpers, "describeError");

    // Start the model's function.
    const started = ctx.evalCode(`(\n${js}\n)()`, "model.js", { type: "global" });
    if (started.error) return outcome(consumeError(started.error));
    promise = started.value;

    // Drive jobs until the promise settles, a limit is hit, or nothing can make progress.
    for (;;) {
      // A host callback may have stopped the run (or found the VM unusable) while we waited.
      if (stop) return outcome(stop);
      const jobs = runtime.executePendingJobs(-1);
      if (jobs.error) return outcome(consumeError(jobs.error));
      if (stop) return outcome(stop);
      if (Date.now() > deadline) return outcome(timeoutStop());

      const state = ctx.getPromiseState(promise);
      if (state.type === "rejected") return outcome(consumeError(state.error));
      if (state.type === "fulfilled") {
        const valueH = state.value;
        try {
          const encoded = ctx.callFunction(encode, ctx.undefined, valueH);
          if (encoded.error) return outcome(consumeError(encoded.error));
          const tagged =
            ctx.typeof(encoded.value) === "string" ? ctx.getString(encoded.value) : undefined;
          encoded.value.dispose();
          if (tagged === undefined) return outcome({ status: "ok", value: undefined });
          // The prelude captured what it uses, but the host does not rely on that for the cap.
          const text = tagged.slice(1);
          if (tagged.startsWith("T") || text.length > maxResultChars) {
            return outcome({
              status: "ok",
              value: { truncated: true, preview: text.slice(0, maxResultChars) },
            });
          }
          return outcome({
            status: "ok",
            value: JSON.parse(text),
          });
        } finally {
          if (!state.notAPromise) valueH.dispose();
        }
      }

      if (pending.size === 0 && !runtime.hasPendingJob()) {
        return outcome({
          status: "error",
          error: "the run's promise can never settle: it awaits nothing the host is running",
        });
      }
      await new Promise<void>((resolve) => {
        const timer = setTimeout(resolve, Math.max(0, deadline - Date.now()) + 1);
        wake = () => {
          clearTimeout(timer);
          resolve();
        };
      });
      wake = undefined;
    }
  } catch (e) {
    // An exception from the host side of the VM, not from the model's code.
    corrupted = true;
    if (isHostStackOverflow(e)) {
      return outcome({ status: "limit", error: "the run exceeded its stack limit" });
    }
    return outcome({ status: "error", error: `sandbox failure: ${messageOf(e)}` });
  } finally {
    finished = true;
    if (!corrupted) {
      // Dispose every handle. QuickJS aborts the runtime's dispose if any handle is still
      // alive, so a leak fails loudly here instead of growing memory.
      for (const d of pending) d.dispose();
      pending.clear();
      for (const h of owned) h.dispose();
      for (const h of [promise, encode, describeError, helpers]) h?.dispose();
      ctx.dispose();
      runtime.dispose();
    }
  }
}
