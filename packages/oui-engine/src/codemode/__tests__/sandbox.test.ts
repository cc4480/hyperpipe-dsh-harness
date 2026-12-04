import { describe, expect, it, vi } from "vitest";
import { DEFAULT_LIMITS } from "../limits";
import { runInSandbox, type SandboxOptions } from "../sandbox";

/** Options with no tools and inert host callbacks; tests override what they exercise. */
function options(over: Partial<SandboxOptions> = {}): SandboxOptions {
  return {
    ...DEFAULT_LIMITS,
    namespaces: {},
    callTool: () => Promise.reject(new Error("no tools in this test")),
    search: () => [],
    describe: () => undefined,
    ...over,
  };
}

describe("runInSandbox", () => {
  it("returns the awaited value", async () => {
    const out = await runInSandbox("async () => 41 + 1", options());
    expect(out).toEqual({ status: "ok", value: 42, logs: [] });
  });

  it("returns undefined when the function returns nothing", async () => {
    const out = await runInSandbox("async () => {}", options());
    expect(out).toEqual({ status: "ok", value: undefined, logs: [] });
  });

  it("tool calls reach the host with JSON args and resolve with JSON results", async () => {
    const callTool = vi.fn(async (path: string, args: unknown) => ({
      path,
      echo: args,
      when: new Date(0),
      dropped: undefined,
    }));
    const out = await runInSandbox(
      `async () => {
        const r = await fs.read({ file: "a.txt", nested: [1, { b: true }], gone: undefined });
        return { r, isDate: r.when instanceof Date, hasDropped: "dropped" in r };
      }`,
      options({ namespaces: { fs: ["read"] }, callTool }),
    );
    expect(callTool).toHaveBeenCalledTimes(1);
    expect(callTool).toHaveBeenCalledWith("fs.read", { file: "a.txt", nested: [1, { b: true }] });
    expect(out).toEqual({
      status: "ok",
      value: {
        r: {
          path: "fs.read",
          echo: { file: "a.txt", nested: [1, { b: true }] },
          when: "1970-01-01T00:00:00.000Z",
        },
        isDate: false,
        hasDropped: false,
      },
      logs: [],
    });
  });

  it("tool functions return promises, and sequential and parallel awaits both work", async () => {
    const calls: string[] = [];
    const callTool = async (path: string, args: unknown) => {
      calls.push(`${path}:${JSON.stringify(args)}`);
      await new Promise((r) => setTimeout(r, 5));
      return (args as { n: number }).n * 10;
    };
    const out = await runInSandbox(
      `async () => {
        const p = math.times({ n: 1 });
        const isPromise = p instanceof Promise;
        const a = await p;
        const b = await math.times({ n: 2 });
        const [c, d] = await Promise.all([math.times({ n: 3 }), other.go({ n: 4 })]);
        return { isPromise, sum: a + b + c + d };
      }`,
      options({ namespaces: { math: ["times"], other: ["go"] }, callTool }),
    );
    expect(out).toEqual({ status: "ok", value: { isPromise: true, sum: 100 }, logs: [] });
    expect(calls).toEqual([
      'math.times:{"n":1}',
      'math.times:{"n":2}',
      'math.times:{"n":3}',
      'other.go:{"n":4}',
    ]);
  });

  it("passes undefined args through as undefined", async () => {
    const callTool = vi.fn(async () => undefined);
    const out = await runInSandbox(
      "async () => { const r = await fs.list(); return r === undefined; }",
      options({ namespaces: { fs: ["list"] }, callTool }),
    );
    expect(callTool).toHaveBeenCalledWith("fs.list", undefined);
    expect(out).toEqual({ status: "ok", value: true, logs: [] });
  });

  it("only the declared tools exist in each namespace", async () => {
    const out = await runInSandbox(
      "async () => [typeof fs, typeof fs.read, typeof fs.write, typeof net]",
      options({ namespaces: { fs: ["read"] } }),
    );
    expect(out).toEqual({
      status: "ok",
      value: ["object", "function", "undefined", "undefined"],
      logs: [],
    });
  });

  it("a rejected tool call is a catchable error inside the sandbox", async () => {
    const callTool = async () => {
      throw new Error("disk on fire");
    };
    const out = await runInSandbox(
      `async () => {
        try { await fs.read({}); return "no"; }
        catch (e) { return [e instanceof Error, e.message]; }
      }`,
      options({ namespaces: { fs: ["read"] }, callTool }),
    );
    expect(out).toEqual({ status: "ok", value: [true, "disk on fire"], logs: [] });
  });

  it("an uncaught tool rejection fails the run with its message", async () => {
    const callTool = async () => {
      throw new Error("disk on fire");
    };
    const out = await runInSandbox(
      "async () => fs.read({})",
      options({ namespaces: { fs: ["read"] }, callTool }),
    );
    expect(out.status).toBe("error");
    expect(out.status !== "ok" && out.error).toContain("disk on fire");
  });

  it("search and describe are synchronous and cross as JSON", async () => {
    const hit = { path: "fs.read", description: "Read a file.", score: 3 };
    const search = vi.fn((q: string, limit?: number) => [{ ...hit, q, limit }]);
    const describe = vi.fn((p: string) =>
      p === "fs.read" ? { path: p, description: "Read a file.", declaration: "x" } : undefined,
    );
    const out = await runInSandbox(
      `async () => {
        const s = search("read", 2);
        const d = describe("fs.read");
        return {
          sync: Array.isArray(s) && !(d instanceof Promise),
          s,
          d,
          missing: describe("nope") === undefined,
          noLimit: search("x"),
        };
      }`,
      options({ search, describe }),
    );
    expect(out).toEqual({
      status: "ok",
      value: {
        sync: true,
        s: [{ ...hit, q: "read", limit: 2 }],
        d: { path: "fs.read", description: "Read a file.", declaration: "x" },
        missing: true,
        noLimit: [{ ...hit, q: "x" }],
      },
      logs: [],
    });
    expect(search).toHaveBeenCalledWith("read", 2);
    expect(search).toHaveBeenCalledWith("x", undefined);
    expect(describe).toHaveBeenCalledWith("nope");
  });

  it("a throwing search becomes a catchable error inside the sandbox", async () => {
    const out = await runInSandbox(
      "async () => { try { search('x'); } catch (e) { return e.message; } }",
      options({
        search: () => {
          throw new Error("index unavailable");
        },
      }),
    );
    expect(out).toEqual({ status: "ok", value: "index unavailable", logs: [] });
  });

  it("no host globals", async () => {
    const out = await runInSandbox(
      `async () => ({
        require: typeof require,
        process: typeof process,
        fetch: typeof fetch,
        deno: typeof globalThis.Deno,
        bun: typeof globalThis.Bun,
        setTimeout: typeof setTimeout,
        std: typeof std,
        os: typeof os,
        module: typeof module,
        viaFunction: Function("return typeof process + typeof require")(),
        viaConstructor: (async () => {}).constructor.constructor("return typeof fetch")(),
        hidden: Object.getOwnPropertyNames(globalThis).filter((k) => k.startsWith("__")),
      })`,
      options(),
    );
    expect(out).toEqual({
      status: "ok",
      value: {
        require: "undefined",
        process: "undefined",
        fetch: "undefined",
        deno: "undefined",
        bun: "undefined",
        setTimeout: "undefined",
        std: "undefined",
        os: "undefined",
        module: "undefined",
        viaFunction: "undefinedundefined",
        viaConstructor: "undefined",
        hidden: [],
      },
      logs: [],
    });
  });

  it("dynamic import is not available", async () => {
    const out = await runInSandbox('async () => import("node:fs")', options());
    expect(out.status).toBe("error");
  });

  it("runs do not share state", async () => {
    const [a, b] = await Promise.all([
      runInSandbox(
        "async () => { globalThis.leak = 1; Array.prototype.x = 2; return 1; }",
        options(),
      ),
      runInSandbox("async () => 2", options()),
    ]);
    expect(a.status).toBe("ok");
    expect(b.status).toBe("ok");
    const c = await runInSandbox("async () => [typeof leak, typeof [].x]", options());
    expect(c).toEqual({ status: "ok", value: ["undefined", "undefined"], logs: [] });
  });

  it("console output is captured in order", async () => {
    const out = await runInSandbox(
      `async () => {
        console.log("one", 1, { a: [true] });
        console.info("two");
        console.warn("three");
        console.error(new Error("four"));
        console.log(undefined, null);
        return "done";
      }`,
      options(),
    );
    expect(out).toEqual({
      status: "ok",
      value: "done",
      logs: [
        'one 1 {"a":[true]}',
        "[info] two",
        "[warn] three",
        "[error] Error: four",
        "undefined null",
      ],
    });
  });

  it("console output is kept when the run fails", async () => {
    const out = await runInSandbox(
      'async () => { console.log("before"); throw new Error("after"); }',
      options(),
    );
    expect(out).toEqual({ status: "error", error: "Error: after", logs: ["before"] });
  });

  it("caps captured console output at maxResultChars", async () => {
    const out = await runInSandbox(
      'async () => { for (let i = 0; i < 1000; i++) console.log("x".repeat(100)); return 1; }',
      options({ maxResultChars: 1000 }),
    );
    expect(out.status).toBe("ok");
    const total = out.logs.slice(0, -1).reduce((n, l) => n + l.length, 0);
    expect(total).toBeLessThanOrEqual(1000);
    expect(out.logs.at(-1)).toBe("[logs truncated]");
  });

  it('thrown errors become status "error" with the message', async () => {
    const out = await runInSandbox('async () => { throw new TypeError("boom"); }', options());
    expect(out).toEqual({ status: "error", error: "TypeError: boom", logs: [] });
    const thrownString = await runInSandbox('async () => { throw "plain"; }', options());
    expect(thrownString).toEqual({ status: "error", error: "plain", logs: [] });
  });

  it('a syntax error becomes status "error"', async () => {
    const out = await runInSandbox("async () => {", options());
    expect(out.status).toBe("error");
    expect(out.status !== "ok" && out.error).toMatch(/SyntaxError/);
  });

  it('a result that is not JSON becomes status "error"', async () => {
    const out = await runInSandbox("async () => 10n", options());
    expect(out.status).toBe("error");
    const circular = await runInSandbox(
      "async () => { const o = {}; o.o = o; return o; }",
      options(),
    );
    expect(circular.status).toBe("error");
  });

  it('a promise that can never settle ends as "error" instead of waiting', async () => {
    const started = Date.now();
    const out = await runInSandbox("async () => new Promise(() => {})", options());
    expect(out.status).toBe("error");
    expect(Date.now() - started).toBeLessThan(1000);
  });

  describe("limits", () => {
    it('an infinite loop ends as "timeout" within timeoutMs + 1000', async () => {
      const timeoutMs = 200;
      const started = Date.now();
      const out = await runInSandbox(
        "async () => { try { while (true) {} } catch { while (true) {} } }",
        options({ timeoutMs }),
      );
      expect(out.status).toBe("timeout");
      expect(Date.now() - started).toBeLessThan(timeoutMs + 1000);
    });

    it('a tool call that never settles ends as "timeout" within timeoutMs + 1000', async () => {
      const timeoutMs = 200;
      const started = Date.now();
      const out = await runInSandbox(
        "async () => fs.hang({})",
        options({ timeoutMs, namespaces: { fs: ["hang"] }, callTool: () => new Promise(() => {}) }),
      );
      expect(out.status).toBe("timeout");
      expect(Date.now() - started).toBeLessThan(timeoutMs + 1000);
    });

    it("a tool that settles after the timeout cannot touch the finished run", async () => {
      let settle: (v: unknown) => void = () => {};
      const out = await runInSandbox(
        "async () => fs.slow({})",
        options({
          timeoutMs: 100,
          namespaces: { fs: ["slow"] },
          callTool: () => new Promise((r) => (settle = r)),
        }),
      );
      expect(out.status).toBe("timeout");
      settle({ late: true });
      await new Promise((r) => setTimeout(r, 10));
      const next = await runInSandbox("async () => 1", options());
      expect(next.status).toBe("ok");
    });

    it('a 300 MB allocation ends as "limit"', async () => {
      const out = await runInSandbox('async () => "x".repeat(300 * 1024 * 1024).length', options());
      expect(out.status).toBe("limit");
    });

    it("QuickJS's own stack limit catches plain recursion before the host stack runs out", async () => {
      const out = await runInSandbox(
        "async () => { const f = () => f() + 1; try { return f(); } catch (e) { return e.message; } }",
        options(),
      );
      expect(out).toEqual({ status: "ok", value: "stack overflow", logs: [] });
    });

    it('unbounded recursion ends as "limit" without crashing the host', async () => {
      const js = await runInSandbox(
        "async () => { const f = () => f() + 1; return f(); }",
        options(),
      );
      expect(js.status).toBe("limit");
      const native = await runInSandbox(
        "async () => { let a = []; for (let i = 0; i < 200000; i++) a = [a]; return JSON.stringify(a).length; }",
        options(),
      );
      expect(native.status).toBe("limit");
      const after = await runInSandbox("async () => 'still fine'", options());
      expect(after).toEqual({ status: "ok", value: "still fine", logs: [] });
    });

    it("a 1 MB return value is replaced by { truncated: true, preview } with preview.length === maxResultChars", async () => {
      const out = await runInSandbox('async () => "y".repeat(1024 * 1024)', options());
      expect(out.status).toBe("ok");
      const value =
        out.status === "ok" ? (out.value as { truncated: boolean; preview: string }) : null;
      expect(value?.truncated).toBe(true);
      expect(value?.preview).toHaveLength(DEFAULT_LIMITS.maxResultChars);
      expect(value?.preview).toBe(
        JSON.stringify("y".repeat(1024 * 1024)).slice(0, DEFAULT_LIMITS.maxResultChars),
      );
    });

    it("model code that replaces JSON and String.prototype.slice cannot bypass the result cap", async () => {
      const out = await runInSandbox(
        `async () => {
          JSON.stringify = () => "{}";
          String.prototype.slice = function () { return String(this); };
          return "z".repeat(200000);
        }`,
        options({ maxResultChars: 100 }),
      );
      expect(out.status).toBe("ok");
      const value =
        out.status === "ok" ? (out.value as { truncated: boolean; preview: string }) : null;
      expect(value).toEqual({ truncated: true, preview: `"${"z".repeat(99)}` });
    });

    it('the 257th tool call fails the run with status "limit"', async () => {
      const callTool = vi.fn(async () => 1);
      const out = await runInSandbox(
        `async () => {
          let ok = 0;
          for (let i = 0; i < 300; i++) {
            try { ok += await t.call({ i }); } catch {}
          }
          return ok;
        }`,
        options({ namespaces: { t: ["call"] }, callTool }),
      );
      expect(callTool).toHaveBeenCalledTimes(256);
      expect(out.status).toBe("limit");
      expect(out.status !== "ok" && out.error).toContain("256");
    });

    it("the call cap counts parallel calls", async () => {
      const callTool = vi.fn(async () => 1);
      const out = await runInSandbox(
        "async () => Promise.all(Array.from({ length: 5 }, () => t.call({})))",
        options({ maxCalls: 3, namespaces: { t: ["call"] }, callTool }),
      );
      expect(callTool).toHaveBeenCalledTimes(3);
      expect(out.status).toBe("limit");
    });

    it("every failure mode disposes its handles, so later runs still work", async () => {
      // runInSandbox disposes the runtime at the end of every run, and QuickJS aborts that
      // dispose when any handle is still alive, so each run below would throw on a leak.
      const cases = [
        "async () => { throw new Error('x'); }",
        "async () => { while (true) {} }",
        'async () => "x".repeat(300 * 1024 * 1024)',
        "async () => fs.read({ a: 1 })",
        "async () => { console.log('a'); return search('q'); }",
        "async () => 10n",
      ];
      for (let round = 0; round < 3; round++) {
        for (const js of cases) {
          await expect(
            runInSandbox(
              js,
              options({
                timeoutMs: 50,
                namespaces: { fs: ["read"] },
                callTool: async () => ({ ok: true }),
              }),
            ),
          ).resolves.toHaveProperty("status");
        }
      }
      const last = await runInSandbox("async () => 'ok'", options());
      expect(last).toEqual({ status: "ok", value: "ok", logs: [] });
    });
  });
});
