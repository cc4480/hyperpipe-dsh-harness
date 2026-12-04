import { describe, expect, it } from "vitest";
import type { ToolDescriptor } from "../../tools/types";
import { declarationFor, declarationsFor, schemaToTs } from "../declarations";

const squash = (s: string) => s.replace(/\s+/g, " ").trim();

function tool(over: Partial<ToolDescriptor> = {}): ToolDescriptor {
  return {
    source: "ffmpeg",
    name: "convert",
    originalName: "convert",
    path: "ffmpeg.convert",
    description: "Convert media.",
    inputSchema: { type: "object", properties: { input: { type: "string" } }, required: ["input"] },
    readOnly: false,
    sideEffects: true,
    network: false,
    ...over,
  };
}

describe("schemaToTs", () => {
  it("renders required and optional properties", () => {
    const ts = schemaToTs({
      type: "object",
      properties: { a: { type: "string" }, b: { type: "number" } },
      required: ["a"],
    });
    expect(squash(ts)).toBe("{ a: string; b?: number }");
  });
  it("renders enums as unions of literals", () => {
    expect(schemaToTs({ enum: ["x", "y"] })).toBe('"x" | "y"');
  });
  it("renders const", () => {
    expect(schemaToTs({ const: 3 })).toBe("3");
  });
  it("renders arrays", () => {
    expect(schemaToTs({ type: "array", items: { type: "string" } })).toBe("string[]");
    expect(
      schemaToTs({ type: "array", items: { anyOf: [{ type: "string" }, { type: "number" }] } }),
    ).toBe("(string | number)[]");
    expect(schemaToTs({ type: "array" })).toBe("unknown[]");
  });
  it("renders anyOf and oneOf as unions", () => {
    expect(schemaToTs({ anyOf: [{ type: "string" }, { type: "number" }] })).toBe("string | number");
    expect(schemaToTs({ oneOf: [{ type: "boolean" }, { type: "null" }] })).toBe("boolean | null");
  });
  it("renders type arrays", () => {
    expect(schemaToTs({ type: ["string", "null"] })).toBe("string | null");
  });
  it("maps integer to number", () => {
    expect(schemaToTs({ type: "integer" })).toBe("number");
  });
  it("falls back to unknown", () => {
    expect(schemaToTs({})).toBe("unknown");
    expect(schemaToTs({ $ref: "#/definitions/X" })).toBe("unknown");
    expect(schemaToTs({ type: "weird" })).toBe("unknown");
    expect(schemaToTs(null as never)).toBe("unknown");
  });
  it("handles additionalProperties", () => {
    expect(squash(schemaToTs({ type: "object", additionalProperties: { type: "number" } }))).toBe(
      "{ [key: string]: number }",
    );
    expect(squash(schemaToTs({ type: "object", additionalProperties: true }))).toBe(
      "{ [key: string]: unknown }",
    );
    expect(squash(schemaToTs({ type: "object" }))).toBe("{ [key: string]: unknown }");
    expect(
      squash(
        schemaToTs({
          type: "object",
          properties: { a: { type: "string" } },
          additionalProperties: true,
        }),
      ),
    ).toBe("{ a?: string; [key: string]: unknown }");
  });
  it("quotes property names that are not identifiers", () => {
    const ts = schemaToTs({
      type: "object",
      properties: { "a-b": { type: "string" } },
      required: ["a-b"],
    });
    expect(squash(ts)).toBe('{ "a-b": string }');
  });
  it("emits property descriptions as JSDoc, escaped", () => {
    const ts = schemaToTs({
      type: "object",
      properties: { a: { type: "string", description: "evil */ end" } },
    });
    expect(ts).toContain("/** evil *\\/ end */");
    expect(ts.match(/\*\//g)).toHaveLength(1);
  });
  it("does not recurse forever on deep schemas", () => {
    let s: Record<string, unknown> = { type: "string" };
    for (let i = 0; i < 100; i++) s = { type: "array", items: s };
    expect(schemaToTs(s)).toContain("unknown");
  });
});

describe("declarationFor", () => {
  it("declares a namespaced function returning Promise<unknown> with no output schema", () => {
    const out = squash(declarationFor(tool()));
    expect(out).toBe(
      "declare namespace ffmpeg { /** Convert media. */ function convert(args: { input: string }): Promise<unknown>; }",
    );
  });
  it("uses the output schema when present", () => {
    const out = squash(
      declarationFor(
        tool({
          outputSchema: {
            type: "object",
            properties: { ok: { type: "boolean" } },
            required: ["ok"],
          },
        }),
      ),
    );
    expect(out).toContain("Promise<{ ok: boolean }>");
  });
  it("makes args optional when nothing is required", () => {
    const out = squash(
      declarationFor(
        tool({ inputSchema: { type: "object", properties: { q: { type: "string" } } } }),
      ),
    );
    expect(out).toContain("function convert(args?: { q?: string })");
  });
  it("escapes descriptions so */ cannot end the comment", () => {
    const out = declarationFor(tool({ description: "bad */ declare const x: 1; /*" }));
    expect(out.match(/\*\//g)).toHaveLength(1);
    expect(out).toContain("*\\/");
  });
  it("omits the comment for an empty description", () => {
    expect(declarationFor(tool({ description: "" }))).not.toContain("/**");
  });
});

describe("declarationsFor", () => {
  it("groups tools by source and declares the globals", () => {
    const out = declarationsFor([
      tool(),
      tool({ name: "probe", path: "ffmpeg.probe", description: "Probe." }),
      tool({ source: "git", name: "status", path: "git.status", description: "Status." }),
    ]);
    expect(out.match(/declare namespace ffmpeg/g)).toHaveLength(1);
    expect(out).toContain("declare namespace git");
    expect(out).toContain("function probe(");
    expect(out).toContain("function convert(");
    const flat = squash(out);
    expect(flat).toContain(
      "interface SearchHit { path: string; description: string; score: number; }",
    );
    expect(flat).toContain("declare function search(query: string, limit?: number): SearchHit[];");
    expect(flat).toContain(
      "declare function describe(path: string): { path: string; description: string; declaration: string } | undefined;",
    );
    expect(flat).toContain(
      "declare const console: { log: (...args: unknown[]) => void; info: (...args: unknown[]) => void; warn: (...args: unknown[]) => void; error: (...args: unknown[]) => void; };",
    );
  });
  it("still declares the globals with no tools", () => {
    const out = declarationsFor([]);
    expect(out).toMatch(/declare function search\(/);
    expect(out).toMatch(/declare const console:/);
  });
});
