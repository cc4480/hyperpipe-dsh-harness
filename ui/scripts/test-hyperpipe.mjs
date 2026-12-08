#!/usr/bin/env node
/**
 * HyperPipe layer smoke test.
 *
 * Dependency-free (Node >= 22, builtins only). Checks:
 *   1. ~/.dsh/profiles/studio/cordis.patch.yml has the tool-binaries row with
 *      the expected binaries.
 *   2. Every configured binary path exists and is executable.
 *   3. The sandbox row is present, or SKIP with the reason.
 *   4. The MCP3 worker sidecar and bwrap exist.
 *   5. The UI check is SKIPped with a message (Chrome debug port probe).
 *
 * Prints PASS/FAIL/SKIP lines and exits non-zero when anything FAILs.
 *
 * Usage: node scripts/test-hyperpipe.mjs
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { execFileSync } from 'node:child_process';

const PROFILE_PATCH = path.join(os.homedir(), '.dsh', 'profiles', 'studio', 'cordis.patch.yml');
const MCP3_SIDECAR =
  '/home/celos/hyperpipe-dsh/deepseek-harness/services/hyperpipe-mcp3/hyperpipe_worker.py';
const EXPECTED_BINARIES = ['file', 'jq', 'xxd', 'zstd']; // sorted
const CHROME_DEBUG_PORT = 9222;

let passed = 0;
let failed = 0;
let skipped = 0;

function report(status, label, detail) {
  if (status === 'PASS') passed++;
  else if (status === 'FAIL') failed++;
  else skipped++;
  const suffix = detail ? `  (${detail})` : '';
  console.log(`${status.padEnd(4)}  ${label}${suffix}`);
}

// ---------------------------------------------------------------------------
// Minimal YAML subset parser. Handles what cordis.patch.yml uses: block
// sequences/mappings by indentation, flow sequences/mappings, quoted and plain
// scalars, comments, numbers/booleans/null.
// ---------------------------------------------------------------------------

function stripComment(line) {
  let inSingle = false;
  let inDouble = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === "'" && !inDouble) inSingle = !inSingle;
    else if (ch === '"' && !inSingle) inDouble = !inDouble;
    else if (ch === '#' && !inSingle && !inDouble && (i === 0 || /\s/.test(line[i - 1]))) {
      return line.slice(0, i);
    }
  }
  return line;
}

function parseYaml(source) {
  const lines = [];
  source.split(/\r?\n/).forEach((raw, index) => {
    const text = stripComment(raw);
    if (text.trim() === '') return;
    const indent = text.length - text.trimStart().length;
    lines.push({ indent, text: text.slice(indent), line: index + 1 });
  });
  const state = { lines, pos: 0 };
  if (lines.length === 0) return null;
  return parseBlock(state);
}

function isSeqItem(text) {
  return text === '-' || text.startsWith('- ');
}

function parseBlock(state) {
  const line = state.lines[state.pos];
  return isSeqItem(line.text) ? parseSequence(state, line.indent) : parseMapping(state, line.indent);
}

function parseSequence(state, indent) {
  const { lines } = state;
  const out = [];
  while (
    state.pos < lines.length &&
    lines[state.pos].indent === indent &&
    isSeqItem(lines[state.pos].text)
  ) {
    const line = lines[state.pos];
    const rest = line.text.replace(/^-/, '').trim();
    if (rest === '') {
      state.pos++;
      const next = lines[state.pos];
      out.push(next && next.indent > indent ? parseBlock(state) : null);
    } else if (!/^[{[ '"]/.test(rest) && matchKey(rest)) {
      // Inline mapping entry, e.g. "- id: foo". Rewrite the line as if the
      // mapping started on its own line two columns in, then parse it.
      lines[state.pos] = { indent: indent + 2, text: rest, line: line.line };
      out.push(parseMapping(state, indent + 2));
    } else {
      state.pos++;
      out.push(parseScalar(rest));
    }
  }
  return out;
}

function parseMapping(state, indent) {
  const { lines } = state;
  const out = {};
  while (state.pos < lines.length) {
    const line = lines[state.pos];
    if (line.indent !== indent || isSeqItem(line.text)) break;
    const entry = matchKey(line.text);
    if (!entry) break;
    state.pos++;
    let value;
    if (entry.rest === '') {
      const next = lines[state.pos];
      value = next && next.indent > indent ? parseBlock(state) : null;
    } else {
      value = parseScalar(entry.rest);
    }
    Object.defineProperty(out, entry.key, {
      value,
      enumerable: true,
      writable: true,
      configurable: true,
    });
    if (!Object.hasOwn(out, '__line')) {
      Object.defineProperty(out, '__line', { value: line.line, enumerable: false });
    }
  }
  return out;
}

function matchKey(text) {
  let inSingle = false;
  let inDouble = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === "'" && !inDouble) inSingle = !inSingle;
    else if (ch === '"' && !inSingle) inDouble = !inDouble;
    else if (ch === ':' && !inSingle && !inDouble) {
      const after = text[i + 1];
      if (after !== undefined && after !== ' ') return null;
      const key = text.slice(0, i).trim();
      if (!key) return null;
      return { key, rest: text.slice(i + 1).trim() };
    }
  }
  return null;
}

function parseScalar(text) {
  const value = text.trim();
  if (value.startsWith('{')) return parseFlowMapping(value);
  if (value.startsWith('[')) return parseFlowSequence(value);
  if (value.length >= 2 && /^'.*'$|^".*"$/.test(value)) return value.slice(1, -1);
  if (value === 'true') return true;
  if (value === 'false') return false;
  if (value === 'null' || value === '~') return null;
  if (/^-?\d+$/.test(value)) return Number(value);
  return value;
}

function splitFlow(inner) {
  const parts = [];
  let depth = 0;
  let quote = null;
  let current = '';
  for (const ch of inner) {
    if (quote) {
      current += ch;
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === "'" || ch === '"') {
      quote = ch;
      current += ch;
      continue;
    }
    if (ch === '{' || ch === '[') depth++;
    else if (ch === '}' || ch === ']') depth--;
    if (ch === ',' && depth === 0) {
      parts.push(current);
      current = '';
      continue;
    }
    current += ch;
  }
  if (current.trim() !== '') parts.push(current);
  return parts.map((part) => part.trim());
}

function parseFlowMapping(text) {
  const inner = text.slice(1, text.lastIndexOf('}'));
  const out = {};
  for (const part of splitFlow(inner)) {
    const entry = matchKey(part);
    if (entry) out[entry.key] = parseScalar(entry.rest);
  }
  return out;
}

function parseFlowSequence(text) {
  const inner = text.slice(1, text.lastIndexOf(']'));
  return splitFlow(inner).map((part) => parseScalar(part));
}

function collectRows(node, out = []) {
  if (Array.isArray(node)) {
    for (const item of node) collectRows(item, out);
  } else if (node && typeof node === 'object') {
    if (typeof node.id === 'string') out.push(node);
    for (const value of Object.values(node)) {
      if (value && typeof value === 'object') collectRows(value, out);
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// Checks
// ---------------------------------------------------------------------------

let rows = [];
let parseError = null;

try {
  const source = fs.readFileSync(PROFILE_PATCH, 'utf8');
  rows = collectRows(parseYaml(source));
  report('PASS', 'profile parsed', `${PROFILE_PATCH}`);
} catch (error) {
  parseError = error;
  report('FAIL', 'profile parsed', `${PROFILE_PATCH}: ${error.message}`);
}

// (1) tool-binaries row with the expected binaries.
const toolRow = rows.find((row) => row.id === 'hyperpipe-tool-binaries');
let configuredBinaries = [];
if (toolRow) {
  report('PASS', 'tool-binaries row present', `${PROFILE_PATCH}:${toolRow.__line} id=${toolRow.id}`);
  if (toolRow.name === '@deepseek-ai/dsh-tool-binaries') {
    report('PASS', 'tool-binaries plugin name', toolRow.name);
  } else {
    report('FAIL', 'tool-binaries plugin name', `expected @deepseek-ai/dsh-tool-binaries, got ${toolRow.name}`);
  }
  configuredBinaries = Array.isArray(toolRow.config?.binaries) ? toolRow.config.binaries : [];
  const actual = configuredBinaries
    .map((binary) => (binary && typeof binary.name === 'string' ? binary.name : String(binary)))
    .sort();
  if (JSON.stringify(actual) === JSON.stringify(EXPECTED_BINARIES)) {
    report('PASS', 'tool-binaries binaries', actual.join(', '));
  } else {
    report(
      'FAIL',
      'tool-binaries binaries',
      `expected ${EXPECTED_BINARIES.join(', ')}, got ${actual.length ? actual.join(', ') : '(none)'}`,
    );
  }
} else {
  report('FAIL', 'tool-binaries row present', `no row with id hyperpipe-tool-binaries in ${PROFILE_PATCH}`);
}

// (2) Every configured binary path exists and is executable.
if (configuredBinaries.length === 0) {
  report('FAIL', 'binary paths executable', 'no binaries configured to check');
}
for (const binary of configuredBinaries) {
  const name = binary?.name ?? '(unnamed)';
  const binaryPath = binary?.path;
  if (typeof binaryPath !== 'string' || !path.isAbsolute(binaryPath)) {
    report('FAIL', `binary ${name}`, `missing absolute path (${JSON.stringify(binaryPath)})`);
    continue;
  }
  try {
    fs.accessSync(binaryPath, fs.constants.X_OK);
    const stat = fs.statSync(binaryPath);
    if (!stat.isFile()) throw new Error('not a regular file');
    report('PASS', `binary ${name}`, `${binaryPath} exists and is executable`);
  } catch (error) {
    report('FAIL', `binary ${name}`, `${binaryPath}: ${error.message}`);
  }
}

// (3) sandbox row present, otherwise SKIP with the reason.
const sandboxRow = rows.find(
  (row) => /sandbox/i.test(String(row.id ?? '')) || /sandbox/i.test(String(row.name ?? '')),
);
if (sandboxRow) {
  report('PASS', 'sandbox row present', `id=${sandboxRow.id} name=${sandboxRow.name}`);
} else if (parseError) {
  report('SKIP', 'sandbox row', `profile could not be parsed: ${parseError.message}`);
} else {
  const permissionRow = rows.find((row) => row.id === 'permission');
  const preset = permissionRow?.config?.defaultPreset ?? 'unknown';
  report(
    'SKIP',
    'sandbox row',
    `no sandbox row in ${PROFILE_PATCH}; permission preset is "${preset}" and no sandbox plugin is linked in the profile`,
  );
}

// (4) MCP3 sidecar and bwrap exist.
try {
  const stat = fs.statSync(MCP3_SIDECAR);
  if (!stat.isFile()) throw new Error('not a regular file');
  report('PASS', 'mcp3 sidecar', MCP3_SIDECAR);
} catch (error) {
  report('FAIL', 'mcp3 sidecar', `${MCP3_SIDECAR}: ${error.message}`);
}

function findExecutable(name) {
  for (const dir of (process.env.PATH ?? '').split(path.delimiter)) {
    if (!dir) continue;
    const candidate = path.join(dir, name);
    try {
      fs.accessSync(candidate, fs.constants.X_OK);
      return candidate;
    } catch {
      // keep looking
    }
  }
  return null;
}

const bwrap = findExecutable('bwrap');
if (!bwrap) {
  report('FAIL', 'bwrap', 'not found on PATH');
} else {
  let version = '';
  try {
    version = execFileSync(bwrap, ['--version'], { encoding: 'utf8' }).trim();
  } catch {
    // version is nice-to-have only
  }
  report('PASS', 'bwrap', `${bwrap}${version ? ` (${version})` : ''}`);
}

// (5) Chrome debug port probe -> UI check is SKIPped with a message.
function probeChromeDebugPort() {
  return new Promise((resolve) => {
    const request = http.get(`http://127.0.0.1:${CHROME_DEBUG_PORT}/json/version`, { timeout: 1000 }, (response) => {
      let body = '';
      response.setEncoding('utf8');
      response.on('data', (chunk) => {
        body += chunk;
      });
      response.on('end', () => {
        try {
          resolve({ available: true, info: JSON.parse(body) });
        } catch {
          resolve({ available: true, info: {} });
        }
      });
    });
    request.on('timeout', () => {
      request.destroy();
      resolve({ available: false });
    });
    request.on('error', () => resolve({ available: false }));
  });
}

const chrome = await probeChromeDebugPort();
if (chrome.available) {
  report(
    'SKIP',
    'ui-check',
    `Chrome debug port ${CHROME_DEBUG_PORT} is available (${chrome.info.Browser ?? 'unknown browser'}); UI check intentionally skipped by this smoke test`,
  );
} else {
  report('SKIP', 'ui-check', `no Chrome debug port on 127.0.0.1:${CHROME_DEBUG_PORT}`);
}

// ---------------------------------------------------------------------------
// Summary
// ---------------------------------------------------------------------------
console.log('');
console.log(`SUMMARY: ${passed} passed, ${failed} failed, ${skipped} skipped (node ${process.version})`);
process.exitCode = failed > 0 ? 1 : 0;
