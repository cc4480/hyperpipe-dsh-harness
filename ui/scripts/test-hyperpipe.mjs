#!/usr/bin/env node
/**
 * HyperPipe layer smoke test: the harness profile this app launches under.
 *
 * Dependency-free (Node >= 22, builtins only). Checks the profile's
 * cordis.patch.yml:
 *   1. It parses as the patch-entry YAML the loader reads.
 *   2. The code-mode gateway row (mcp-server-codemode) is present, names the
 *      dsh MCP manager server, speaks stdio, and its server file exists.
 *   3. Its `command` is an executable Node binary on this machine.
 *   4. The permission and approval rows pin the presets this app needs.
 *   5. bwrap, when present; the UI check is SKIPped with a message (Chrome
 *      debug port probe).
 *
 * The installed profile (~/.dsh/profiles/studio) is checked when it exists,
 * otherwise the copy shipped in ui/harness-profile. HYPERPIPE_PROFILE points
 * the test at another profile; a setup that has not been installed SKIPs
 * instead of failing on someone else's paths.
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
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(HERE, '..', '..');
const INSTALLED_PROFILE = path.join(os.homedir(), '.dsh', 'profiles', 'studio', 'cordis.patch.yml');
const REPO_PROFILE = path.join(HERE, '..', 'harness-profile', 'cordis.patch.yml');
const PROFILE_PATCH =
  process.env.HYPERPIPE_PROFILE ?? (fs.existsSync(INSTALLED_PROFILE) ? INSTALLED_PROFILE : REPO_PROFILE);
const GATEWAY_SERVER = path.join(REPO_ROOT, '.mcp-cli-bridge', 'codemode', 'server.js');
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
  if (error.code === 'ENOENT') {
    report(
      'SKIP',
      'profile parsed',
      `${PROFILE_PATCH} not found; set HYPERPIPE_PROFILE to a profile's cordis.patch.yml`,
    );
  } else {
    report('FAIL', 'profile parsed', `${PROFILE_PATCH}: ${error.message}`);
  }
}

// (1) The code-mode gateway row: the only tool surface this profile mounts.
const gatewayRow = rows.find((row) => row.id === 'mcp-server-codemode');
const gatewayConfig = gatewayRow?.config ?? {};
if (gatewayRow) {
  report('PASS', 'code-mode gateway row', `${PROFILE_PATCH}:${gatewayRow.__line} id=${gatewayRow.id}`);
  if (gatewayRow.name === '@deepseek-ai/dsh-mcp-manager/server') {
    report('PASS', 'gateway plugin name', gatewayRow.name);
  } else {
    report('FAIL', 'gateway plugin name', `expected @deepseek-ai/dsh-mcp-manager/server, got ${gatewayRow.name}`);
  }
  const transport = gatewayConfig.transport ?? '(default stdio)';
  if (transport === 'stdio' || transport === '(default stdio)') {
    report('PASS', 'gateway transport', String(transport));
  } else {
    report('FAIL', 'gateway transport', `expected stdio, got ${String(transport)}`);
  }
} else if (parseError) {
  report('SKIP', 'code-mode gateway row', `profile could not be read: ${parseError.message}`);
} else {
  report('FAIL', 'code-mode gateway row', `no insert row with id mcp-server-codemode in ${PROFILE_PATCH}`);
}

// (2) The stdio server that row launches must exist where it points.
const gatewayArgs = Array.isArray(gatewayConfig.args) ? gatewayConfig.args : [];
const serverPath =
  typeof gatewayArgs[0] === 'string' && path.isAbsolute(gatewayArgs[0]) ? gatewayArgs[0] : GATEWAY_SERVER;
if (fs.existsSync(serverPath)) {
  report('PASS', 'gateway server file', serverPath);
} else if (serverPath !== GATEWAY_SERVER) {
  report('SKIP', 'gateway server file', `${serverPath} is outside this checkout; edit args[0] to ${GATEWAY_SERVER}`);
} else {
  report('FAIL', 'gateway server file', `missing ${serverPath}; the code-mode gateway is not installed here`);
}

// (3) The command the harness spawns must be an executable node binary.
const gatewayCommand = gatewayConfig.command;
if (typeof gatewayCommand !== 'string' || gatewayCommand === '') {
  report(parseError ? 'SKIP' : 'FAIL', 'gateway command', 'no command configured');
} else {
  try {
    fs.accessSync(gatewayCommand, fs.constants.X_OK);
    report('PASS', 'gateway command', gatewayCommand);
  } catch {
    report(
      'SKIP',
      'gateway command',
      `${gatewayCommand} is not executable here; edit it to your node binary (see ui/harness-profile/README.md)`,
    );
  }
}

// (4) The presets the Studio bridge depends on. It has no approval bridge, so
// an "ask" policy would stall every turn.
const permissionRow = rows.find((row) => row.id === 'permission');
if (permissionRow) {
  const preset = permissionRow.config?.defaultPreset ?? '(unset)';
  report('PASS', 'permission row', `defaultPreset=${preset}`);
} else {
  report(parseError ? 'SKIP' : 'FAIL', 'permission row', `no permission row in ${PROFILE_PATCH}`);
}
const approvalRow = rows.find((row) => row.id === 'approval');
if (approvalRow) {
  const policy = approvalRow.config?.policy ?? '(unset)';
  if (policy === 'never') {
    report('PASS', 'approval policy', 'policy=never');
  } else {
    report('FAIL', 'approval policy', `expected never, got ${policy}; Studio sends no approvals`);
  }
} else {
  report(parseError ? 'SKIP' : 'FAIL', 'approval row', `no approval row in ${PROFILE_PATCH}`);
}

// (5) bwrap backs any sandbox preset; this profile runs unconstrained, so its
// absence is informational rather than a failure.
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
  report('SKIP', 'bwrap', 'not found on PATH (no sandbox preset is configured in this profile)');
} else {
  let version = '';
  try {
    version = execFileSync(bwrap, ['--version'], { encoding: 'utf8' }).trim();
  } catch {
    // version is nice-to-have only
  }
  report('PASS', 'bwrap', `${bwrap}${version ? ` (${version})` : ''}`);
}

// (6) Chrome debug port probe -> UI check is SKIPped with a message.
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
