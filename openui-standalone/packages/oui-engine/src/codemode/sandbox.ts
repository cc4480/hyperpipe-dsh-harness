import variant from "@jitl/quickjs-singlefile-mjs-release-asyncify";
import {
  newQuickJSAsyncWASMModuleFromVariant,
  QuickJSWASMModule,
  type QuickJSContext,
  type QuickJSDeferredPromise,
  type QuickJSHandle,
  type QuickJSRuntime,
} from "quickjs-emscripten-core";
import type { Limits } from "./limits";

export type SandboxOptions = Limits & {
  /** Namespace name to the tool names in it; `ns.tool` calls `callTool("ns.tool", args)`. */
  namespaces: Record<string, string[]>;
  /** `signal` aborts when the run ends, whether or not this call has settled. */
  callTool(path: string, args: unknown, signal: AbortSignal): Promise<unknown>;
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
/** The largest delay Node timers accept; a longer one fires after 1 ms, with a warning. */
const MAX_TIMER_MS = 2 ** 31 - 1;
const LIMIT_KEYS = ["timeoutMs", "maxCalls", "memoryBytes", "maxResultChars"] as const;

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

/** A message for any thrown value; never throws, even for hostile values. */
function messageOf(e: unknown): string {
  try {
    return e instanceof Error ? String(e.message) : String(e);
  } catch {
    return "unprintable error";
  }
}

/** The error's name when it is a usable string, else "Error"; never throws. */
function nameOf(e: unknown): string {
  try {
    return e instanceof Error && typeof e.name === "string" && e.name !== "" ? e.name : "Error";
  } catch {
    return "Error";
  }
}

function isHostStackOverflow(e: unknown): boolean {
  return e instanceof RangeError && /call stack/i.test(e.message);
}

/** Each limit must be a finite number greater than zero; anything else would disable it. */
function checkLimits(limits: Limits): void {
  for (const key of LIMIT_KEYS) {
    const value: unknown = limits[key];
    if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) {
      throw new Error(
        `invalid sandbox limit ${key}: ${String(value)} (must be a finite number greater than zero)`,
      );
    }
  }
}

/** Where tool results go. The run empties it when it ends, so late results are dropped. */
interface ResultSink {
  deliver?: (id: number, ok: boolean, value: unknown) => void;
}

/**
 * Start one tool call. This lives outside runInSandbox so that its callbacks capture only the
 * call id and the sink: once the run ends and empties the sink, a slow or hung tool no longer
 * keeps the run's context, and so its WebAssembly module, reachable.
 */
function startToolCall(
  options: SandboxOptions,
  path: string,
  args: unknown,
  signal: AbortSignal,
  id: number,
  sink: ResultSink,
): void {
  Promise.resolve()
    .then(() => options.callTool(path, args, signal))
    .then(
      (value) => sink.deliver?.(id, true, value),
      (error: unknown) => sink.deliver?.(id, false, error),
    )
    // deliver handles its own errors; this only guarantees nothing rejects unhandled.
    .catch(() => {});
}

/**
 * Run one async arrow function expression (already stripped to JavaScript) in a fresh QuickJS
 * instance, and settle its promise. Each run gets its own WebAssembly module, so no state,
 * and no corruption from a failed run, carries over to the next.
 *
 * Throws (rejects) only when a limit is not a finite number greater than zero, or when the
 * end-of-run dispose finds a leaked handle, which is a bug in this module.
 */
export async function runInSandbox(js: string, options: SandboxOptions): Promise<SandboxOutcome> {
  checkLimits(options);
  const { maxCalls, memoryBytes, maxResultChars } = options;
  const timeoutMs = Math.min(options.timeoutMs, MAX_TIMER_MS);
  const module = await newQuickJSAsyncWASMModuleFromVariant(variant);
  const deadline = Date.now() + timeoutMs;
  const logs: string[] = [];
  /** Each log entry costs its length plus one, so empty lines count against the budget too. */
  let logCost = 0;
  let logsTruncated = false;
  const markerCost = Math.min(LOGS_TRUNCATED.length + 1, maxResultChars);
  let calls = 0;
  let nextCallId = 0;
  /** Set when the run must stop no matter what the guest does next. */
  let stop: Stop | undefined;
  /**
   * Set when a host-side exception interrupted the run. The VM may have been mid-call, so the
   * final dispose is best effort and its errors are swallowed instead of reported as leaks.
   */
  let failed = false;
  /**
   * Set when the host stack overflowed inside the VM. The unwind skipped QuickJS's own cleanup,
   * so its objects are still linked and any dispose would trip QuickJS's leak assertion (which
   * prints to stderr). The run's WebAssembly instance is dropped whole instead.
   */
  let abandoned = false;
  /** Tool calls the guest is still awaiting, by call id. Emptied when the run ends. */
  const deferreds = new Map<number, QuickJSDeferredPromise>();
  const abort = new AbortController();
  const sink: ResultSink = {};
  let wake: (() => void) | undefined;

  let runtime: QuickJSRuntime | undefined;
  let ctx: QuickJSContext | undefined;
  const owned: QuickJSHandle[] = [];
  let helpers: QuickJSHandle | undefined;
  let encode: QuickJSHandle | undefined;
  let describeError: QuickJSHandle | undefined;
  let promise: QuickJSHandle | undefined;

  const timeoutStop = (): Stop => ({
    status: "timeout",
    error: `the run exceeded its time limit of ${timeoutMs} ms`,
  });

  /**
   * Logs stay within maxResultChars, counting each entry as its length plus one. Room for the
   * one LOGS_TRUNCATED marker is always kept back; a budget smaller than the marker gets the
   * marker cut to fit.
   */
  const pushLog = (line: string) => {
    if (logsTruncated) return;
    if (logCost + line.length + 1 + markerCost <= maxResultChars) {
      logs.push(line);
      logCost += line.length + 1;
      return;
    }
    const room = maxResultChars - logCost;
    if (room >= 1) logs.push(LOGS_TRUNCATED.slice(0, room - 1));
    logsTruncated = true;
  };

  const outcome = (o: Stop | { status: "ok"; value: unknown }): SandboxOutcome =>
    o.status === "ok"
      ? { status: "ok", value: o.value, logs }
      : { status: o.status, error: o.error, logs };

  try {
    // QuickJSAsyncWASMModule.newRuntime (quickjs-emscripten-core 0.32.0) unregisters the
    // runtime's callbacks before it frees the runtime, so freeing a host function during that
    // teardown throws. The base class frees first, then unregisters. Nothing here suspends the
    // VM (host calls settle through deferred promises), so the base runtime serves on the
    // asyncify build.
    const rt: QuickJSRuntime = QuickJSWASMModule.prototype.newRuntime.call(module);
    runtime = rt;
    rt.setMemoryLimit(memoryBytes);
    rt.setMaxStackSize(MAX_STACK_BYTES);
    rt.setInterruptHandler(() => stop !== undefined || Date.now() > deadline);
    const vm: QuickJSContext = rt.newContext();
    ctx = vm;

    const own = (h: QuickJSHandle): QuickJSHandle => {
      owned.push(h);
      return h;
    };

    /** A JSON string handle for a host value, or undefined for undefined. */
    const jsonHandle = (value: unknown): QuickJSHandle => {
      const text = value === undefined ? undefined : JSON.stringify(value);
      return text === undefined ? vm.undefined : vm.newString(text);
    };

    const stringArg = (h: QuickJSHandle | undefined): string =>
      h !== undefined && vm.typeof(h) === "string" ? vm.getString(h) : "";

    sink.deliver = (id, ok, value) => {
      const deferred = deferreds.get(id);
      if (!deferred) return;
      deferreds.delete(id);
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
          const h = text === undefined ? vm.undefined : vm.newString(text);
          deferred.resolve(h);
          h.dispose();
        } else {
          const h = vm.newError({ name: nameOf(failure), message: messageOf(failure) });
          deferred.reject(h);
          h.dispose();
        }
      } catch (e) {
        failed = true;
        if (isHostStackOverflow(e)) abandoned = true;
        stop ??=
          Date.now() > deadline
            ? timeoutStop()
            : { status: "error", error: `could not deliver a tool result: ${messageOf(e)}` };
      } finally {
        try {
          deferred.dispose();
        } catch {
          failed = true;
        }
        wake?.();
      }
    };

    const toolPaths = new Set(
      Object.entries(options.namespaces).flatMap(([ns, names]) => names.map((n) => `${ns}.${n}`)),
    );

    const hostCall = own(
      vm.newFunction("call", (pathH, argsH) => {
        const path = stringArg(pathH);
        if (!toolPaths.has(path)) throw new Error(`unknown tool: ${path}`);
        calls++;
        if (calls > maxCalls) {
          const error = `the run exceeded its limit of ${maxCalls} tool calls`;
          stop ??= { status: "limit", error };
          throw new Error(error);
        }
        const args: unknown =
          argsH === undefined || vm.typeof(argsH) !== "string"
            ? undefined
            : JSON.parse(vm.getString(argsH));
        const id = nextCallId++;
        const deferred = vm.newPromise();
        deferreds.set(id, deferred);
        startToolCall(options, path, args, abort.signal, id, sink);
        return deferred.handle;
      }),
    );
    const hostSearch = own(
      vm.newFunction("search", (queryH, limitH) => {
        const limit =
          limitH !== undefined && vm.typeof(limitH) === "number" ? vm.getNumber(limitH) : undefined;
        return jsonHandle(options.search(stringArg(queryH), limit));
      }),
    );
    const hostDescribe = own(
      vm.newFunction("describe", (pathH) => jsonHandle(options.describe(stringArg(pathH)))),
    );
    const hostLog = own(
      vm.newFunction("log", (levelH, textH) => {
        const level = stringArg(levelH);
        const text = stringArg(textH);
        pushLog(level === "log" ? text : `[${level}] ${text}`);
      }),
    );

    /** Describe a guest error value; falls back to a fixed text when the VM cannot. */
    const errorText = (errorH: QuickJSHandle): string => {
      if (describeError) {
        const r = vm.callFunction(describeError, vm.undefined, errorH);
        if (r.error) {
          r.error.dispose();
        } else {
          const text = vm.typeof(r.value) === "string" ? vm.getString(r.value) : undefined;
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

    // Install the globals.
    const preludeFn = vm.unwrapResult(vm.evalCode(PRELUDE, "prelude.js", { type: "global" }));
    const nsJson = vm.newString(JSON.stringify(options.namespaces));
    const max = vm.newNumber(maxResultChars);
    const installed = vm.callFunction(
      preludeFn,
      vm.undefined,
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
    encode = vm.getProp(helpers, "encode");
    describeError = vm.getProp(helpers, "describeError");

    // Start the model's function.
    const started = vm.evalCode(`(\n${js}\n)()`, "model.js", { type: "global" });
    if (started.error) return outcome(consumeError(started.error));
    promise = started.value;

    // Drive jobs until the promise settles, a limit is hit, or nothing can make progress.
    for (;;) {
      // A host callback may have stopped the run (or found the VM unusable) while we waited.
      if (stop) return outcome(stop);
      const jobs = rt.executePendingJobs(-1);
      if (jobs.error) return outcome(consumeError(jobs.error));
      if (stop) return outcome(stop);
      if (Date.now() > deadline) return outcome(timeoutStop());

      const state = vm.getPromiseState(promise);
      if (state.type === "rejected") return outcome(consumeError(state.error));
      if (state.type === "fulfilled") {
        const valueH = state.value;
        try {
          const encoded = vm.callFunction(encode, vm.undefined, valueH);
          if (encoded.error) return outcome(consumeError(encoded.error));
          const tagged =
            vm.typeof(encoded.value) === "string" ? vm.getString(encoded.value) : undefined;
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
          return outcome({ status: "ok", value: JSON.parse(text) });
        } finally {
          if (!state.notAPromise) valueH.dispose();
        }
      }

      if (deferreds.size === 0 && !rt.hasPendingJob()) {
        return outcome({
          status: "error",
          error: "the run's promise can never settle: it awaits nothing the host is running",
        });
      }
      await new Promise<void>((resolve) => {
        const delay = Math.min(MAX_TIMER_MS, Math.max(0, deadline - Date.now()) + 1);
        const timer = setTimeout(resolve, delay);
        wake = () => {
          clearTimeout(timer);
          resolve();
        };
      });
      wake = undefined;
    }
  } catch (e) {
    // An exception from the host side of the VM, not from the model's code.
    failed = true;
    if (isHostStackOverflow(e)) {
      abandoned = true;
      return outcome({ status: "limit", error: "the run exceeded its stack limit" });
    }
    if (Date.now() > deadline) return outcome(timeoutStop());
    return outcome({ status: "error", error: `sandbox failure: ${messageOf(e)}` });
  } finally {
    // Drop late results, and tell running tools the run is over.
    sink.deliver = undefined;
    wake = undefined;
    const open = [...deferreds.values()];
    deferreds.clear();
    try {
      abort.abort();
    } catch {
      // A throwing abort listener belongs to the tool, not to this run.
    }
    // Dispose every handle, then the context and runtime. QuickJS aborts the runtime's dispose
    // if any object is still alive, so on a clean run a leak fails loudly here.
    const disposeAll = () => {
      for (const d of open) d.dispose();
      for (const h of owned.splice(0)) h.dispose();
      for (const h of [promise, encode, describeError, helpers]) h?.dispose();
      ctx?.dispose();
      runtime?.dispose();
    };
    if (abandoned) {
      // Nothing to dispose: see `abandoned`.
    } else if (failed) {
      try {
        disposeAll();
      } catch {
        // The VM was interrupted mid-call; its instance is dropped with this run either way.
      }
    } else {
      disposeAll();
    }
  }
}
