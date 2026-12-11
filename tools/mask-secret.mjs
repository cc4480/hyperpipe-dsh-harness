#!/usr/bin/env node
// mask-secret.mjs — YAML-aware secret masking for credential files (audit finding L4).
// Masks WHOLE scalar values as units: block scalars (| and >, with chomping/indent
// indicators), multi-line quoted scalars, multi-line plain scalars, and flow
// collections. Continuation lines are consumed with the value, never left behind.
// Read-only: prints masked YAML to stdout; never writes or modifies the input file.
//
// Default: mask every scalar value (fail-closed, for credential files).
// --keys-only <regex>: mask only values whose key or an ancestor key matches
//   (case-insensitive); other values, including their continuation lines, stay intact.
// Full-line comments, keys, and indentation are kept. Trailing comments on masked
// lines are dropped (they can echo the secret). Unrecognized content lines are
// masked whole (fail-closed). Aliases (*x) are kept; they carry no secret bytes.
//
// Limitations: not a general YAML parser. Keys containing ":" or "#" must be quoted.
// Anchors/tags are preserved, but aliases may not resolve in masked output.
// Malformed or unsupported constructs are masked whole rather than parsed.
//
// Usage: node mask-secret.mjs <file|-> [--keys-only <regex>] [--marker <text>]
// Test:  node --test mask-secret.test.mjs

import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const DEFAULT_MARKER = "[REDACTED]";
const USAGE = "usage: node mask-secret.mjs <file|-> [--keys-only <regex>] [--marker <text>]\n";

function indentOf(line) {
  let n = 0;
  while (n < line.length && (line[n] === " " || line[n] === "\t")) n++;
  return n;
}
const isBlank = (l) => /^\s*$/.test(l);
const isComment = (l) => /^\s*#/.test(l);

// Split a trailing comment from an inline value, quote-aware.
function splitComment(s) {
  let q = null;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q === '"') { if (c === "\\") i++; else if (c === '"') q = null; }
    else if (q === "'") { if (c === "'") { if (s[i + 1] === "'") i++; else q = null; } }
    else if (c === '"' || c === "'") q = c;
    else if (c === "#" && (i === 0 || /\s/.test(s[i - 1])))
      return { value: s.slice(0, i).trimEnd(), comment: s.slice(i) };
  }
  return { value: s.trimEnd(), comment: "" };
}

// Index just after the closing quote starting at s[start], or -1 if unclosed.
function quotedEnd(s, start) {
  const q = s[start];
  let i = start + 1;
  if (q === '"') {
    while (i < s.length) {
      if (s[i] === "\\") i += 2;
      else if (s[i] === '"') return i + 1;
      else i++;
    }
    return -1;
  }
  while (i < s.length) {
    if (s[i] === "'") {
      if (s[i + 1] === "'") i += 2;
      else return i + 1;
    } else i++;
  }
  return -1;
}

// Index of the closing quote anywhere in a continuation line, or -1.
function closeIndex(s, q) {
  if (q === '"') {
    for (let i = 0; i < s.length; i++) {
      if (s[i] === "\\") i++;
      else if (s[i] === '"') return i;
    }
    return -1;
  }
  for (let i = 0; i < s.length; i++) {
    if (s[i] === "'") {
      if (s[i + 1] === "'") i++;
      else return i;
    }
  }
  return -1;
}

// Net flow-collection bracket depth of a line, quote-aware.
function flowDelta(s) {
  let d = 0, q = null;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q === '"') { if (c === "\\") i++; else if (c === '"') q = null; }
    else if (q === "'") { if (c === "'") { if (s[i + 1] === "'") i++; else q = null; } }
    else if (c === '"' || c === "'") q = c;
    else if (c === "[" || c === "{") d++;
    else if (c === "]" || c === "}") d--;
  }
  return d;
}

const ENTRY_RE = /^(\s*)(-\s+)?(.*)$/;
const KEY_RE = /^("(?:[^"\\]|\\.)*"|'(?:[^']|'')*'|[^:#\s][^:#]*?)\s*:(?:\s+(.*))?$/;
const PREFIX_RE = /^(?:[&!]\S+\s+)*/;
const ONLY_PREFIX_RE = /^(?:[&!]\S+\s*)+$/;

export function maskYaml(text, opts = {}) {
  const marker = opts.marker ?? DEFAULT_MARKER;
  const keysOnly = opts.keysOnly ? new RegExp(opts.keysOnly, "i") : null;
  const crlf = text.includes("\r\n");
  const finalNewline = /\n$/.test(text);
  const lines = text.split(/\r?\n/);
  if (finalNewline) lines.pop();
  const out = [];
  const ancestors = [];
  let masked = 0;
  const quotedMarker = '"' + String(marker).replace(/\\/g, "\\\\").replace(/"/g, '\\"') + '"';

  const matches = (key, maxIndent) => {
    if (!keysOnly) return true;
    const bare = (k) => k.replace(/^["']|["']$/g, "");
    if (key !== null && keysOnly.test(bare(key))) return true;
    return ancestors.some((a) => a.indent <= maxIndent && keysOnly.test(bare(a.key)));
  };

  // Index one past the last line of the value starting on lines[start].
  // base = indentation that continuation lines must exceed.
  function consumeValue(start, value, base) {
    if (/^[|>]/.test(value)) {
      let j = start + 1;
      while (j < lines.length && (isBlank(lines[j]) || indentOf(lines[j]) > base)) j++;
      while (j > start + 1 && isBlank(lines[j - 1])) j--;
      return j;
    }
    if (value[0] === '"' || value[0] === "'") {
      const q = value[0];
      let closed = quotedEnd(value, 0) !== -1;
      let j = start;
      while (!closed && j + 1 < lines.length) { j++; closed = closeIndex(lines[j], q) !== -1; }
      return j + 1;
    }
    if (value[0] === "[" || value[0] === "{") {
      let depth = flowDelta(value);
      let j = start;
      while (depth > 0 && j + 1 < lines.length) {
        j++;
        if (!isBlank(lines[j]) && !isComment(lines[j])) depth += flowDelta(lines[j]);
      }
      return j + 1;
    }
    if (/^\*\S+$/.test(value)) return start + 1;
    let j = start + 1;
    while (j < lines.length && (isBlank(lines[j]) || indentOf(lines[j]) > base)) j++;
    while (j > start + 1 && isBlank(lines[j - 1])) j--;
    return j;
  }

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (isBlank(line) || isComment(line) || /^\s*(---|\.\.\.|%)/.test(line)) {
      out.push(line); i++; continue;
    }
    const m = ENTRY_RE.exec(line);
    const indent = m[1].length;
    const dash = m[2] || "";
    const rest = m[3];
    const kc = indent + dash.length;
    const km = KEY_RE.exec(rest);
    if (km) {
      const key = km[1];
      while (ancestors.length && ancestors[ancestors.length - 1].indent >= kc) ancestors.pop();
      ancestors.push({ indent: kc, key });
      const { value } = splitComment(km[2] ?? "");
      if (value === "" || ONLY_PREFIX_RE.test(value) || /^\*\S+$/.test(value)) {
        out.push(line); i++; continue;
      }
      const base = kc;
      const end = consumeValue(i, value, base);
      if (!matches(key, kc)) {
        for (let j = i; j < end; j++) out.push(lines[j]);
      } else {
        out.push(m[1] + dash + key + ": " + PREFIX_RE.exec(value)[0] + quotedMarker);
        masked++;
      }
      i = end; continue;
    }
    if (dash && rest !== "") {
      const { value } = splitComment(rest);
      if (value === "" || ONLY_PREFIX_RE.test(value) || /^\*\S+$/.test(value)) {
        out.push(line); i++; continue;
      }
      const end = consumeValue(i, value, indent);
      if (!matches(null, indent)) {
        for (let j = i; j < end; j++) out.push(lines[j]);
      } else {
        out.push(m[1] + dash + PREFIX_RE.exec(value)[0] + quotedMarker);
        masked++;
      }
      i = end; continue;
    }
    if (dash) { out.push(line); i++; continue; }
    // Unrecognized content line: fail-closed, mask whole.
    out.push(m[1] + quotedMarker); masked++; i++;
  }

  const eol = crlf ? "\r\n" : "\n";
  return { text: out.join(eol) + (finalNewline ? eol : ""), masked };
}

function main(argv) {
  const args = argv.slice(2);
  let file = null, keysOnly = null, marker = DEFAULT_MARKER;
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === "--help" || a === "-h") { process.stdout.write(USAGE); return 0; }
    else if (a === "--keys-only") keysOnly = args[++i];
    else if (a === "--marker") marker = args[++i];
    else if (a.startsWith("--")) { process.stderr.write("mask-secret: unknown option: " + a + "\n"); return 2; }
    else file = a;
  }
  if (file === null) { process.stderr.write(USAGE); return 2; }
  if (keysOnly !== undefined && keysOnly !== null) {
    try { new RegExp(keysOnly, "i"); } catch { process.stderr.write("mask-secret: bad --keys-only regex\n"); return 2; }
  }
  let text;
  try { text = file === "-" ? readFileSync(0, "utf8") : readFileSync(file, "utf8"); }
  catch (e) { process.stderr.write("mask-secret: cannot read " + file + ": " + e.message + "\n"); return 1; }
  const res = maskYaml(text, { keysOnly, marker });
  process.stdout.write(res.text);
  process.stderr.write("mask-secret: masked " + res.masked + " value(s)\n");
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exit(main(process.argv));
}
