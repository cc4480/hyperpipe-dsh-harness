const RESERVED = new Set([
  // ECMAScript reserved words
  "await",
  "break",
  "case",
  "catch",
  "class",
  "const",
  "continue",
  "debugger",
  "default",
  "delete",
  "do",
  "else",
  "enum",
  "export",
  "extends",
  "false",
  "finally",
  "for",
  "function",
  "if",
  "import",
  "in",
  "instanceof",
  "new",
  "null",
  "return",
  "super",
  "switch",
  "this",
  "throw",
  "true",
  "try",
  "typeof",
  "var",
  "void",
  "while",
  "with",
  "yield",
  // strict-mode and contextual reserved words
  "let",
  "static",
  "implements",
  "interface",
  "package",
  "private",
  "protected",
  "public",
  // extras
  "arguments",
  "eval",
  "undefined",
  "NaN",
  "Infinity",
]);

/** Turn an arbitrary tool name into a safe JavaScript identifier. */
export function sanitizeName(raw: string): string {
  let s = raw.replace(/[^A-Za-z0-9_$]/g, "_");
  if (s === "" || /^[0-9]/.test(s)) s = `_${s}`;
  if (RESERVED.has(s)) s = `${s}_`;
  return s;
}

export function flatName(source: string, tool: string): string {
  return `${source}__${tool}`;
}
