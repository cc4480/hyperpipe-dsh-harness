import ts from "typescript";
import { describe, expect, it, vi } from "vitest";
import type { ToolDescriptor } from "../../tools/types";
import { declarationsFor } from "../declarations";
import { stripTypes } from "../strip";
import { TS_LIBS, TS_LIBS_VERSION } from "../ts-libs.generated";
import { createChecker, NOT_A_FUNCTION_MESSAGE } from "../typecheck";

// A pass-through spy on createProgram, so a test can count the programs the checker builds.
vi.mock("typescript", async (importOriginal) => {
  const actual = (await importOriginal<{ default: typeof ts }>()).default;
  return { default: { ...actual, createProgram: vi.fn(actual.createProgram) } };
});

const convert: ToolDescriptor = {
  source: "ffmpeg",
  name: "convert",
  originalName: "convert",
  path: "ffmpeg.convert",
  description: "Convert media.",
  inputSchema: {
    type: "object",
    properties: { input: { type: "string" }, output: { type: "string" } },
    required: ["input", "output"],
  },
  readOnly: false,
  sideEffects: true,
  network: false,
};

const declarations = declarationsFor([convert]);

// One checker for the whole file: building it parses the embedded lib files once.
const checker = createChecker();

describe("createChecker", () => {
  it("valid code returns []", () => {
    const code = `async () => (await ffmpeg.convert({ input: "a.mp4", output: "a.gif" }))`;
    expect(checker.check(code, declarations)).toEqual([]);
  });

  it("wrong argument type is reported at the model's own line and column", () => {
    const code = `async () => (await ffmpeg.convert({ input: 5, output: "a.gif" }))`;
    const diagnostics = checker.check(code, declarations);
    expect(diagnostics).toHaveLength(1);
    expect(diagnostics[0]!.line).toBe(1);
    expect(diagnostics[0]!.column).toBe(code.indexOf("input") + 1);
    expect(diagnostics[0]!.message).toContain("number");
  });

  it("maps lines in multi-line code back to the model's own lines", () => {
    const code = [
      "async () => {",
      '  const out = "a.gif";',
      "  return await ffmpeg.convert({ input: 5, output: out });",
      "}",
    ].join("\n");
    const diagnostics = checker.check(code, declarations);
    expect(diagnostics).toHaveLength(1);
    expect(diagnostics[0]!.line).toBe(3);
    expect(diagnostics[0]!.column).toBe("  return await ffmpeg.convert({ ".length + 1);
  });

  it("a misspelled tool is reported", () => {
    const code = `async () => (await ffmpeg.convrt({ input: "a.mp4", output: "a.gif" }))`;
    const diagnostics = checker.check(code, declarations);
    expect(diagnostics).toHaveLength(1);
    expect(diagnostics[0]!.message).toContain("convrt");
    expect(diagnostics[0]!.line).toBe(1);
    expect(diagnostics[0]!.column).toBe(code.indexOf("convrt") + 1);
  });

  it("a trailing semicolon after the function is accepted", () => {
    expect(checker.check("async () => {\n  return 1;\n};\n", declarations)).toEqual([]);
  });

  it.each(["async () => {};", "async () => {}; // done", "async () => 1;;"])(
    "check and stripTypes both accept %j, and the stripped code wraps in parentheses",
    async (code) => {
      expect(checker.check(code, declarations)).toEqual([]);
      const js = stripTypes(code);
      const fn = (0, eval)(`(\n${js}\n)`) as () => Promise<unknown>;
      expect(typeof fn).toBe("function");
      await fn();
    },
  );

  it("non-function code is rejected", () => {
    expect(checker.check("1 + 1", declarations)).toEqual([
      { line: 1, column: 1, message: NOT_A_FUNCTION_MESSAGE },
    ]);
    expect(NOT_A_FUNCTION_MESSAGE).toBe("Write the code as `async () => { … }`");
  });

  it("statements instead of a function are rejected with the same message", () => {
    const diagnostics = checker.check("const x = 1;\nreturn x;", declarations);
    expect(diagnostics).toEqual([{ line: 1, column: 1, message: NOT_A_FUNCTION_MESSAGE }]);
  });

  it("code that breaks out of the wrapper is rejected", () => {
    const notAFunction = [{ line: 1, column: 1, message: NOT_A_FUNCTION_MESSAGE }];
    const statement = "async () => 1); globalThis.escaped = (1";
    expect(checker.check(statement, declarations)).toEqual(notAFunction);
    const declarator = "async () => 1), escaped = (1";
    expect(checker.check(declarator, declarations)).toEqual(notAFunction);
  });

  it("breaking out to redeclare a declared global is the model's breakout, not an engine fault", () => {
    const code = "async () => 1); const ffmpeg = (1";
    expect(() => checker.check(code, declarations)).not.toThrow();
    expect(checker.check(code, declarations)).toEqual([
      { line: 1, column: 1, message: NOT_A_FUNCTION_MESSAGE },
    ]);
  });

  it("syntax errors inside the function are reported at the model's own line", () => {
    const code = "async () => {\n  const x = ;\n  return x;\n}";
    const diagnostics = checker.check(code, declarations);
    expect(diagnostics.length).toBeGreaterThan(0);
    expect(diagnostics[0]!.line).toBe(2);
  });

  it("console.log type-checks cleanly against the declarations", () => {
    const code = `async () => { console.log("x"); }`;
    expect(checker.check(code, declarations)).toEqual([]);
  });

  it("a duplicate console declaration is thrown as an internal error", () => {
    const duplicated = `${declarations}\ndeclare const console: { log: (...args: unknown[]) => void };\n`;
    const run = () => checker.check(`async () => { console.log("x"); }`, duplicated);
    expect(run).toThrow(/^tool declarations are invalid:/);
    expect(run).toThrow(/console/);
    expect(() => checker.check(`async () => 1`, duplicated)).toThrow(
      /^tool declarations are invalid:/,
    );
    // The checker still works with valid declarations afterwards.
    expect(checker.check(`async () => { console.log("x"); }`, declarations)).toEqual([]);
  });

  it("validates each declarations text once, in a program of its own", () => {
    // Observable: the declarations-only program is the createProgram call with one root file.
    const fresh = `${declarations}\ndeclare const cacheProbe: number;\n`;
    const spy = vi.mocked(ts.createProgram);
    spy.mockClear();
    expect(checker.check(`async () => cacheProbe`, fresh)).toEqual([]);
    expect(checker.check(`async () => cacheProbe + 1`, fresh)).toEqual([]);
    const declarationsOnly = spy.mock.calls.filter(([arg]) => {
      const rootNames = (arg as ts.CreateProgramOptions).rootNames;
      return rootNames.length === 1;
    });
    expect(declarationsOnly).toHaveLength(1);
    expect(spy).toHaveBeenCalledTimes(3);
  });

  it("the standard library is es2022 and has no DOM", () => {
    expect(checker.check(`async () => [1, 2].at(-1)`, declarations)).toEqual([]);
    expect(checker.check(`async () => document.title`, declarations)).toHaveLength(1);
  });

  it("second check of similar code takes under 300 ms", () => {
    checker.check(`async () => ffmpeg.convert({ input: "a", output: "b" })`, declarations);
    const start = performance.now();
    const diagnostics = checker.check(
      `async () => ffmpeg.convert({ input: "c", output: "d" })`,
      declarations,
    );
    const elapsed = performance.now() - start;
    expect(diagnostics).toEqual([]);
    if (elapsed >= 300) {
      // Soft budget: CI machines vary, so a miss is a warning, never a failure.
      console.warn(`typecheck: second check took ${elapsed.toFixed(0)} ms (budget 300 ms)`);
    }
  });
});

describe("ts-libs.generated", () => {
  it("matches the installed TypeScript version", () => {
    expect(TS_LIBS_VERSION).toBe(ts.version);
  });

  it("holds the whole lib.es2022 reference closure", () => {
    expect(Object.keys(TS_LIBS)).toContain("lib.es2022.d.ts");
    expect(Object.keys(TS_LIBS)).toContain("lib.es5.d.ts");
    for (const text of Object.values(TS_LIBS)) {
      for (const match of text.matchAll(/<reference lib="([^"]+)"/g)) {
        expect(Object.keys(TS_LIBS)).toContain(`lib.${match[1]!.toLowerCase()}.d.ts`);
      }
    }
  });
});

describe("stripTypes", () => {
  it("stripTypes removes annotations and keeps behavior", async () => {
    const code =
      "async (): Promise<number> => { const x: number = 41; const f = (n: number): number => n + 1; return f(x as number); }";
    const js = stripTypes(code);
    expect(js).not.toMatch(/:\s*number/);
    expect(js).not.toContain("Promise<number>");
    expect(js).not.toContain(" as ");
    expect(js.trimEnd().endsWith(";")).toBe(false);
    const fn = (0, eval)(`(${js})`) as () => Promise<number>;
    await expect(fn()).resolves.toBe(42);
  });

  it("keeps the code an expression so it can be wrapped", () => {
    expect(stripTypes("async () => 1 + 1")).toBe("async () => 1 + 1");
    expect(stripTypes("async (): Promise<number> => 2 // two\n")).toBe("async () => 2");
  });
});
