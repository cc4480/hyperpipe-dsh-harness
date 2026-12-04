import type { JsonSchema, ToolDescriptor } from "../tools/types";

const MAX_DEPTH = 32;
const IDENT = /^[A-Za-z_$][A-Za-z0-9_$]*$/;

interface Rendered {
  text: string;
  union: boolean;
}

const UNKNOWN: Rendered = { text: "unknown", union: false };

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

/** Make text safe to place inside a `/** ... *\/` comment. */
function escapeComment(text: string): string {
  return text.replace(/\*\//g, "*\\/");
}

function jsdoc(description: unknown): string {
  if (typeof description !== "string" || description.trim() === "") return "";
  return `/** ${escapeComment(description.trim())} */`;
}

function literal(value: unknown): string | undefined {
  if (value === null) return "null";
  if (typeof value === "string" || typeof value === "boolean") return JSON.stringify(value);
  if (typeof value === "number" && Number.isFinite(value)) return JSON.stringify(value);
  return undefined;
}

function union(parts: Rendered[]): Rendered {
  const texts = [...new Set(parts.map((p) => p.text))];
  if (texts.length === 0) return UNKNOWN;
  if (texts.includes("unknown")) return UNKNOWN;
  return { text: texts.join(" | "), union: texts.length > 1 };
}

function primitive(type: unknown, schema: JsonSchema, depth: number): Rendered {
  switch (type) {
    case "string":
      return { text: "string", union: false };
    case "number":
    case "integer":
      return { text: "number", union: false };
    case "boolean":
      return { text: "boolean", union: false };
    case "null":
      return { text: "null", union: false };
    case "array": {
      const items = isRecord(schema["items"]) ? render(schema["items"], depth + 1) : UNKNOWN;
      return { text: `${items.union ? `(${items.text})` : items.text}[]`, union: false };
    }
    case "object":
      return objectType(schema, depth);
    default:
      return UNKNOWN;
  }
}

function objectType(schema: JsonSchema, depth: number): Rendered {
  const props = isRecord(schema["properties"]) ? schema["properties"] : {};
  const required = new Set(
    Array.isArray(schema["required"])
      ? schema["required"].filter((r) => typeof r === "string")
      : [],
  );
  const members: string[] = [];
  for (const [key, value] of Object.entries(props)) {
    const sub = isRecord(value) ? value : {};
    const name = IDENT.test(key) ? key : JSON.stringify(key);
    const doc = jsdoc(sub["description"]);
    members.push(
      `${doc ? `${doc} ` : ""}${name}${required.has(key) ? "" : "?"}: ${render(sub, depth + 1).text}`,
    );
  }
  const extra = schema["additionalProperties"];
  if (isRecord(extra)) {
    members.push(`[key: string]: ${render(extra, depth + 1).text}`);
  } else if (extra === true || (extra === undefined && members.length === 0)) {
    members.push("[key: string]: unknown");
  }
  return { text: members.length === 0 ? "{}" : `{ ${members.join("; ")} }`, union: false };
}

function render(schema: unknown, depth: number): Rendered {
  if (!isRecord(schema) || depth > MAX_DEPTH) return UNKNOWN;
  if ("$ref" in schema) return UNKNOWN;

  if ("const" in schema) {
    const lit = literal(schema["const"]);
    return lit === undefined ? UNKNOWN : { text: lit, union: false };
  }
  if (Array.isArray(schema["enum"])) {
    const lits = schema["enum"].map(literal);
    if (lits.length === 0 || lits.some((l) => l === undefined)) return UNKNOWN;
    return union((lits as string[]).map((text) => ({ text, union: false })));
  }
  const variants = Array.isArray(schema["anyOf"])
    ? schema["anyOf"]
    : Array.isArray(schema["oneOf"])
      ? schema["oneOf"]
      : undefined;
  if (variants) {
    if (variants.length === 0) return UNKNOWN;
    return union(variants.map((v) => render(v, depth + 1)));
  }
  if (Array.isArray(schema["type"])) {
    if (schema["type"].length === 0) return UNKNOWN;
    return union(schema["type"].map((t) => primitive(t, schema, depth)));
  }
  if (typeof schema["type"] === "string") return primitive(schema["type"], schema, depth);
  return UNKNOWN;
}

/** Convert a JSON Schema into a TypeScript type expression. Unsupported constructs become `unknown`. */
export function schemaToTs(schema: JsonSchema): string {
  return render(schema, 0).text;
}

function hasRequired(schema: JsonSchema): boolean {
  return isRecord(schema) && Array.isArray(schema["required"]) && schema["required"].length > 0;
}

function functionDeclaration(tool: ToolDescriptor): string {
  const doc = jsdoc(tool.description);
  const args = `args${hasRequired(tool.inputSchema) ? "" : "?"}: ${schemaToTs(tool.inputSchema)}`;
  const ret = tool.outputSchema ? schemaToTs(tool.outputSchema) : "unknown";
  return `${doc ? `${doc}\n  ` : ""}function ${tool.name}(${args}): Promise<${ret}>;`;
}

/** `declare namespace <source> { ... }` for a single tool. */
export function declarationFor(tool: ToolDescriptor): string {
  return `declare namespace ${tool.source} {\n  ${functionDeclaration(tool)}\n}`;
}

const GLOBALS = `interface SearchHit {
  path: string;
  description: string;
  score: number;
}
/** Search the available tools by keyword. */
declare function search(query: string, limit?: number): SearchHit[];
/** Describe a tool by its path, for example "ffmpeg.convert". */
declare function describe(path: string): { path: string; description: string; declaration: string } | undefined;
declare const console: {
  log: (...args: unknown[]) => void;
  info: (...args: unknown[]) => void;
  warn: (...args: unknown[]) => void;
  error: (...args: unknown[]) => void;
};`;

/** Declarations for every tool, grouped into one namespace per source, plus the sandbox globals. */
export function declarationsFor(tools: ToolDescriptor[]): string {
  const bySource = new Map<string, ToolDescriptor[]>();
  for (const t of tools) {
    const list = bySource.get(t.source) ?? [];
    list.push(t);
    bySource.set(t.source, list);
  }
  const namespaces = [...bySource].map(
    ([source, list]) =>
      `declare namespace ${source} {\n${list.map((t) => `  ${functionDeclaration(t)}`).join("\n")}\n}`,
  );
  return [...namespaces, GLOBALS].join("\n\n") + "\n";
}
