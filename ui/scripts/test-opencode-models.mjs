#!/usr/bin/env node
// Probe the OpenCode free models over the OpenAI-compatible inference endpoint.
// Credentials are read from the local OpenCode store into memory only and are
// never printed, logged or embedded in output.
//
// Usage: node test-opencode-models.mjs [--base https://opencode.ai/inference/openai/v1]

import { DatabaseSync } from 'node:sqlite';
import { existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const DEFAULT_BASE = 'https://opencode.ai/inference/openai/v1';
const TIMEOUT_MS = 30_000;

const MODELS = [
  'subq-savant-1.4-free',
  'tinsel-alpha-free',
  'seaglass-alpha-free',
  'tidepool-alpha-free',
  'hy4-flash-free',
  'iceman-free',
  'flint-40b-free',
  'deepseek-v4.1-flash-free',
  'nemotron-3.5-super-vl-free',
  'mimo-v2.6-flash-free',
  'nemotron-3.5-lightning-free',
  'big-pickle',
];

// ---------------------------------------------------------------------------
// CLI / config
// ---------------------------------------------------------------------------

function argValue(name) {
  const argv = process.argv.slice(2);
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === name && i + 1 < argv.length) return argv[i + 1];
    if (argv[i].startsWith(name + '=')) return argv[i].slice(name.length + 1);
  }
  return undefined;
}

const base = (argValue('--base') || process.env.OPENCODE_INFERENCE_BASE || DEFAULT_BASE).replace(/\/+$/, '');

// ---------------------------------------------------------------------------
// Credential discovery (value stays in memory; only the source is reported)
// ---------------------------------------------------------------------------

function keyFromValue(value) {
  if (!value) return undefined;
  const raw = String(value).trim();
  try {
    const parsed = JSON.parse(raw);
    const key = parsed.access || parsed.apiKey || parsed.api_key || parsed.key || parsed.token;
    if (key) return String(key);
  } catch {
    // not JSON: treat as a raw token
  }
  return raw.length > 0 ? raw : undefined;
}

function loadKey() {
  const home = homedir();

  // 1) OpenCode's SQLite store: credential table, integration "opencode".
  const dbPath = process.env.OPENCODE_DB || join(home, '.local/share/opencode/opencode.db');
  if (existsSync(dbPath)) {
    try {
      const db = new DatabaseSync(dbPath, { readOnly: true });
      try {
        const row = db
          .prepare(
            "SELECT value FROM credential WHERE integration_id = 'opencode' AND active = 1 ORDER BY time_updated DESC LIMIT 1",
          )
          .get();
        const key = keyFromValue(row?.value);
        if (key) return { key, source: `${dbPath} (credential: opencode)` };
      } finally {
        db.close();
      }
    } catch {
      // fall through to service.json
    }
  }

  // 2) service.json fallback.
  const servicePath = join(home, '.config/opencode/service.json');
  if (existsSync(servicePath)) {
    try {
      const parsed = JSON.parse(readFileSync(servicePath, 'utf8'));
      const key = keyFromValue(parsed.password || parsed.apiKey || parsed.key || parsed.token);
      if (key) return { key, source: servicePath };
    } catch {
      // ignore
    }
  }

  return null;
}

// ---------------------------------------------------------------------------
// Output helpers (everything goes through redact before printing)
// ---------------------------------------------------------------------------

function redact(text, secret) {
  let out = String(text ?? '');
  if (secret) out = out.split(secret).join('[REDACTED]');
  return out;
}

function oneLine(text, max = 60) {
  const flat = String(text ?? '').replace(/\s+/g, ' ').trim();
  return flat.length > max ? flat.slice(0, max - 1) + '…' : flat;
}

function statusNote(status) {
  switch (status) {
    case 401:
      return 'unauthorized (bad key)';
    case 402:
      return 'payment required (no balance)';
    case 403:
      return 'forbidden';
    case 404:
      return 'not found';
    case 429:
      return 'rate limited';
    default:
      return '';
  }
}

function errorMessage(response) {
  const body = response.json;
  if (body) {
    if (typeof body.error === 'string') return body.error;
    if (body.error && typeof body.error.message === 'string') return body.error.message;
    if (typeof body.message === 'string') return body.message;
  }
  return response.text ? oneLine(response.text, 200) : '(empty body)';
}

// ---------------------------------------------------------------------------
// HTTP
// ---------------------------------------------------------------------------

async function request(path, key, init = {}) {
  const response = await fetch(base + path, {
    ...init,
    headers: {
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
      ...(init.headers || {}),
    },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  const text = await response.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    json = undefined;
  }
  return {
    status: response.status,
    ok: response.ok,
    text,
    json,
    retryAfter: response.headers.get('retry-after') || undefined,
  };
}

// ---------------------------------------------------------------------------
// Probe one model (catalog id first, bare id when the catalog id is unknown)
// ---------------------------------------------------------------------------

// The endpoint signals an unknown catalog id with 404, but it can also answer
// 400 "Model is unavailable". Treat both as "try the bare id".
function isUnknownModel(status, message) {
  if (status === 404) return true;
  if (status !== 400 && status !== 422) return false;
  return /model/i.test(message) && /(unavailable|not found|unknown|invalid|does not exist)/i.test(message);
}

async function probeModel(id, key) {
  const candidates = [`opencode/${id}`, id];
  const statuses = [];
  let last = { outcome: 'ERROR', detail: 'no attempt made' };

  for (let i = 0; i < candidates.length; i++) {
    const model = candidates[i];
    try {
      const response = await request('/chat/completions', key, {
        method: 'POST',
        body: JSON.stringify({
          model,
          messages: [{ role: 'user', content: 'Reply with exactly: ok' }],
          max_tokens: 8,
        }),
      });
      statuses.push(response.status);

      if (response.status === 200) {
        const choice = response.json?.choices?.[0];
        const content = choice?.message?.content ?? '';
        const hasOk = /\bok\b/i.test(content);
        const outcome = hasOk ? 'PASS' : 'FAIL';
        const detail = hasOk
          ? oneLine(content)
          : content
            ? oneLine(content)
            : `(empty content, finish_reason=${choice?.finish_reason ?? 'n/a'})`;
        last = { outcome, detail };
        break;
      }

      const note = statusNote(response.status);
      const message = errorMessage(response);
      last = {
        outcome: 'ERROR',
        detail: oneLine([note, message].filter(Boolean).join(': ')),
        retryAfter: response.status === 429 ? response.retryAfter : undefined,
      };

      // An unknown catalog id justifies retrying with the bare id.
      if (i === 0 && isUnknownModel(response.status, message)) continue;
      break;
    } catch (error) {
      const message =
        error?.name === 'TimeoutError'
          ? `timeout after ${TIMEOUT_MS / 1000}s`
          : error?.message || String(error);
      statuses.push('ERR');
      last = { outcome: 'ERROR', detail: oneLine(message) };
      break;
    }
  }

  return { id, statuses: statuses.join('→'), ...last };
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

const credential = loadKey();
if (!credential) {
  console.log(
    'SKIP: no OpenCode credential found in ~/.local/share/opencode/opencode.db (credential table, integration "opencode") or ~/.config/opencode/service.json',
  );
  process.exit(0);
}

const { key, source } = credential;
console.log(`Endpoint:   ${base}`);
console.log(`Credential: found in ${source} (value redacted)`);
console.log('');

// Advertised models
let advertised = [];
try {
  const response = await request('/models', key, { method: 'GET' });
  if (response.status === 200) {
    advertised = (response.json?.data ?? []).map((m) => m.id);
    console.log(`Advertised model ids (${advertised.length}):`);
    console.log('  ' + advertised.join(', '));
    const missing = MODELS.filter((m) => !advertised.includes(m));
    console.log(`  Targets not advertised: ${missing.length ? missing.join(', ') : '(none)'}`);
  } else {
    const note = statusNote(response.status);
    console.log(`GET /models -> HTTP ${response.status}${note ? ` (${note})` : ''}: ${redact(errorMessage(response), key)}`);
  }
} catch (error) {
  const message = error?.name === 'TimeoutError' ? `timeout after ${TIMEOUT_MS / 1000}s` : error?.message || String(error);
  console.log(`GET /models -> ERROR: ${redact(oneLine(message), key)}`);
}
console.log('');

// Probe each model
const results = [];
for (const id of MODELS) {
  const result = await probeModel(id, key);
  result.detail = redact(result.detail, key);
  results.push(result);
}

// Table
const header = ['Model', 'HTTP', 'Result', 'Detail (first 60 chars)'];
const rows = results.map((r) => [r.id, r.statuses || '-', r.outcome, oneLine(r.detail)]);
const widths = header.map((h, i) => Math.max(h.length, ...rows.map((row) => String(row[i]).length)));
const line = (cells) => cells.map((cell, i) => String(cell).padEnd(widths[i])).join('  ');

console.log(line(header));
console.log(widths.map((w) => '-'.repeat(w)).join('  '));
for (const row of rows) console.log(line(row));
console.log('');

const retryAfters = [...new Set(results.map((r) => r.retryAfter).filter(Boolean))];
if (retryAfters.length) {
  const hints = retryAfters.map((s) => `${s}s (~${(Number(s) / 3600).toFixed(1)}h)`).join(', ');
  console.log(`Note: 429 responses report retry-after ${hints} (free-tier quota reset).`);
}

// Summary
const count = (outcome) => results.filter((r) => r.outcome === outcome).length;
const pass = count('PASS');
const fail = count('FAIL');
const error = count('ERROR');
console.log(
  `Summary: ${results.length} models -> ${pass} PASS, ${fail} FAIL, ${error} ERROR ` +
    `(exit ${pass > 0 ? 0 : 1}; non-zero only when every model fails)`,
);

process.exitCode = pass > 0 ? 0 : 1;
