#!/usr/bin/env node
// OpenCode shim for the Anything app — rebuilt 2026-12-09 (Lane E).
//
// Contract (from ui/src/lib/llm-config.ts + ui/scripts/*opencode*):
//   - OpenAI-compatible endpoint at http://127.0.0.1:3460/v1
//   - App sends model ids as "opencode/<bare-id>" and its OWN tool
//     definitions (codemode_*). Tools are passed through UNCHANGED:
//     never substituted with any other tool set, for any lane.
//   - Unknown model -> HTTP 400, loudly. No silent fallback, ever.
//
// Upstream: the OpenCode v2 server on 127.0.0.1:4096 (/api, Basic auth;
// password read from ./server-password, never logged). Transport is
// session create -> session generate -> session delete. The v2 generate
// endpoint has no native tools field, so caller tool definitions are
// forwarded verbatim (byte-identical JSON) inside the prompt payload,
// and both the received and forwarded forms are hash-logged as receipt.

import { createServer } from 'node:http';
import { readFileSync, appendFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFile } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { homedir } from 'node:os';

const HERE = dirname(fileURLToPath(import.meta.url));
const HOST = '127.0.0.1';
const PORT = 3460;
const UPSTREAM = 'http://127.0.0.1:4096';
const OPENCODE_BIN =
  process.env.OPENCODE_BIN || join(homedir(), 'super-anything/.opencode/bin/opencode');
const LOG_FILE = join(HERE, 'shim.log');
const GENERATE_TIMEOUT_MS = 300_000;

const sha256 = (s) => createHash('sha256').update(s).digest('hex');
function log(obj) {
  const line = JSON.stringify({ ts: new Date().toISOString(), ...obj });
  try { appendFileSync(LOG_FILE, line + '\n'); } catch {}
  console.log(line);
}

let serverPassword = '';
try {
  serverPassword = readFileSync(join(HERE, 'server-password'), 'utf8').trim();
} catch (e) {
  console.error('FATAL: cannot read server-password:', e.message);
  process.exit(1);
}
const AUTH = 'Basic ' + Buffer.from('opencode:' + serverPassword).toString('base64');

// --- Model catalog -------------------------------------------------------
// Fallback = the app's own contract list (ui/scripts FREE_MODELS) plus the
// extra id the server catalog carries. Live list comes from the server's
// own catalog via , refreshed periodically.
const FALLBACK_MODELS = [
  'subq-savant-1.4-free', 'tinsel-alpha-free', 'seaglass-alpha-free',
  'tidepool-alpha-free', 'hy4-flash-free', 'iceman-free', 'flint-40b-free',
  'deepseek-v4.1-flash-free', 'nemotron-3.5-super-vl-free',
  'mimo-v2.6-flash-free', 'nemotron-3.5-lightning-free', 'big-pickle',
  'muse-ember-1.1-free',
];
let knownModels = new Set(FALLBACK_MODELS);

function refreshCatalog() {
  execFile(OPENCODE_BIN, ['models'], { timeout: 30_000 }, (err, stdout) => {
    if (err) { log({ event: 'catalog_refresh_failed', error: String(err.message || err) }); return; }
    const ids = new Set(FALLBACK_MODELS);
    for (const line of String(stdout).split('\n')) {
      const m = line.trim().match(/^opencode\/(.+)$/);
      if (m) ids.add(m[1].trim());
    }
    knownModels = ids;
    log({ event: 'catalog_refresh', count: ids.size });
  });
}
refreshCatalog();
setInterval(refreshCatalog, 10 * 60 * 1000).unref();

// --- Upstream helpers ----------------------------------------------------
async function upstream(path, { method = 'GET', body, timeoutMs = 30_000 } = {}) {
  const res = await fetch(UPSTREAM + path, {
    method,
    headers: { Authorization: AUTH, 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(timeoutMs),
  });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch {}
  return { status: res.status, json, text };
}

// --- Prompt flattening ---------------------------------------------------
function contentToText(content) {
  if (typeof content === 'string') return content;
  if (Array.isArray(content)) {
    return content.map((p) => {
      if (typeof p === 'string') return p;
      if (p?.type === 'text') return p.text ?? '';
      if (p?.type === 'image_url') return '[image]';
      return JSON.stringify(p);
    }).join('');
  }
  return content == null ? '' : JSON.stringify(content);
}

function flattenMessages(messages) {
  const toolNames = new Map();
  const lines = [];
  for (const msg of messages ?? []) {
    const role = msg?.role ?? 'user';
    if (role === 'system') lines.push('System: ' + contentToText(msg.content));
    else if (role === 'user') lines.push('User: ' + contentToText(msg.content));
    else if (role === 'assistant') {
      const t = contentToText(msg.content);
      if (t) lines.push('Assistant: ' + t);
      for (const call of msg.tool_calls ?? []) {
        const fn = call?.function ?? {};
        if (call?.id && fn.name) toolNames.set(call.id, fn.name);
        lines.push('Assistant called tool ' + (fn.name ?? '?') + ' with arguments ' + (fn.arguments ?? '{}'));
      }
    } else if (role === 'tool') {
      const name = toolNames.get(msg.tool_call_id) || msg.name || 'tool';
      lines.push('Tool result (' + name + '): ' + contentToText(msg.content));
    } else {
      lines.push(role + ': ' + contentToText(msg.content));
    }
  }
  return lines.join('\n\n');
}

// --- HTTP layer ----------------------------------------------------------
function sendJson(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(body);
}
function errorBody(message, code) {
  return { error: { message, type: 'invalid_request_error', code } };
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (c) => {
      size += c.length;
      if (size > 16 * 1024 * 1024) { reject(new Error('request body too large')); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

let seq = 0;
async function handleChatCompletions(req, res) {
  const reqId = 'shim-' + Date.now().toString(36) + '-' + (++seq);
  let body;
  try { body = JSON.parse(await readBody(req)); }
  catch { return sendJson(res, 400, errorBody('Request body is not valid JSON', 'bad_json')); }

  const rawModel = typeof body.model === 'string' ? body.model : '';
  const bare = rawModel.startsWith('opencode/') ? rawModel.slice('opencode/'.length) : rawModel;

  // Tools: received verbatim. Logged with hash as the pass-through receipt.
  const toolsJson = Array.isArray(body.tools) ? JSON.stringify(body.tools) : null;
  const toolsInfo = toolsJson
    ? {
        count: body.tools.length,
        names: body.tools.map((t) => t?.function?.name ?? t?.name ?? '?'),
        sha256: sha256(toolsJson),
        json: toolsJson.length <= 8000 ? toolsJson : toolsJson.slice(0, 8000) + '...[truncated, sha256 covers full]',
      }
    : { count: 0, names: [], sha256: null };
  log({ event: 'request', id: reqId, model: rawModel, stream: !!body.stream, tools_received: toolsInfo });

  // Loud model validation. Unknown model -> 400. No fallback, no default.
  if (!bare || !knownModels.has(bare)) {
    log({ event: 'model_rejected', id: reqId, model: rawModel });
    return sendJson(res, 400, errorBody(
      'Model is unavailable: ' + (rawModel || '(missing)') +
      '. Known opencode models: ' + [...knownModels].map((m) => 'opencode/' + m).join(', '),
      'model_unavailable'));
  }

  // Build the upstream prompt. Caller tool definitions are embedded
  // byte-identically (tools_forwarded hash == tools_received hash).
  let prompt = flattenMessages(body.messages);
  if (toolsJson) {
    prompt += '\n\n# Caller-provided tools (verbatim)\n' +
      'The caller provided the following tool definitions, unchanged:\n\n' +
      toolsJson + '\n' +
      '--- end of caller-provided tools ---\n\n' +
      'If a tool is needed, answer with a JSON object of the form ' +
      '{"tool_call":{"name":<one of the names above>,"arguments":{...}}} and nothing else. ' +
      'Never invent tools that are not in this list.';
    log({ event: 'tools_forwarded', id: reqId, sha256: sha256(toolsJson), embedded_verbatim: true });
  }

  const started = Date.now();
  let sessionId = null;
  try {
    const created = await upstream('/api/session', {
      method: 'POST',
      body: { model: { id: bare, providerID: 'opencode' } },
    });
    if (created.status !== 200 || !created.json?.data?.id) {
      log({ event: 'upstream_error', id: reqId, stage: 'create', status: created.status, body: created.text.slice(0, 300) });
      return sendJson(res, 502, { error: { message: 'OpenCode server failed to create a session (HTTP ' + created.status + ')', type: 'upstream_error', code: 'upstream_create_failed' } });
    }
    sessionId = created.json.data.id;

    const gen = await upstream('/api/session/' + sessionId + '/generate', {
      method: 'POST',
      body: { prompt },
      timeoutMs: GENERATE_TIMEOUT_MS,
    });
    if (gen.status !== 200 || typeof gen.json?.data?.text !== 'string') {
      log({ event: 'upstream_error', id: reqId, stage: 'generate', status: gen.status, body: gen.text.slice(0, 300) });
      return sendJson(res, 502, { error: { message: 'OpenCode server generation failed (HTTP ' + gen.status + '): ' + gen.text.slice(0, 200), type: 'upstream_error', code: 'upstream_generate_failed' } });
    }

    const text = gen.json.data.text;
    const tokens = gen.json.data.tokens ?? {};
    const usage = {
      prompt_tokens: tokens.input ?? 0,
      completion_tokens: tokens.output ?? 0,
      total_tokens: (tokens.input ?? 0) + (tokens.output ?? 0),
    };
    log({ event: 'response', id: reqId, model: rawModel, session: sessionId, ms: Date.now() - started, usage });

    const completionId = 'chatcmpl-' + reqId;
    const createdTs = Math.floor(Date.now() / 1000);
    if (body.stream) {
      res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
      const chunk = (delta, finish) => 'data: ' + JSON.stringify({
        id: completionId, object: 'chat.completion.chunk', created: createdTs, model: rawModel,
        choices: [{ index: 0, delta, finish_reason: finish }],
      }) + '\n\n';
      res.write(chunk({ role: 'assistant', content: text }, null));
      res.write(chunk({}, 'stop'));
      // OpenAI streaming usage: final chunk with empty choices + usage.
      // LangChain only surfaces usage_metadata from this chunk; without it
      // Token Lab records the turn as incomplete (no usage reported).
      res.write('data: ' + JSON.stringify({
        id: completionId, object: 'chat.completion.chunk', created: createdTs, model: rawModel,
        choices: [], usage,
      }) + '\n\n');
      res.write('data: [DONE]\n\n');
      res.end();
    } else {
      sendJson(res, 200, {
        id: completionId, object: 'chat.completion', created: createdTs, model: rawModel,
        choices: [{ index: 0, message: { role: 'assistant', content: text }, finish_reason: 'stop' }],
        usage,
      });
    }
  } catch (e) {
    log({ event: 'upstream_exception', id: reqId, error: String(e?.message || e) });
    if (!res.headersSent) sendJson(res, 502, { error: { message: 'OpenCode server unreachable: ' + String(e?.message || e), type: 'upstream_error', code: 'upstream_unreachable' } });
    else res.end();
  } finally {
    if (sessionId) upstream('/api/session/' + sessionId, { method: 'DELETE' }).catch(() => {});
  }
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://' + HOST + ':' + PORT);
  try {
    if (req.method === 'GET' && url.pathname === '/health') {
      let up = false;
      try { const r = await upstream('/api/session'); up = r.status === 200; } catch {}
      return sendJson(res, 200, { ok: true, shim: 'opencode-shim', upstream: UPSTREAM, upstream_ok: up, models: knownModels.size });
    }
    if (req.method === 'GET' && (url.pathname === '/v1/models' || url.pathname === '/models')) {
      return sendJson(res, 200, {
        object: 'list',
        data: [...knownModels].sort().map((m) => ({ id: 'opencode/' + m, object: 'model', owned_by: 'opencode' })),
      });
    }
    if (req.method === 'POST' && (url.pathname === '/v1/chat/completions' || url.pathname === '/chat/completions')) {
      return await handleChatCompletions(req, res);
    }
    return sendJson(res, 404, errorBody('Not found: ' + req.method + ' ' + url.pathname, 'not_found'));
  } catch (e) {
    log({ event: 'handler_exception', error: String(e?.message || e) });
    if (!res.headersSent) sendJson(res, 500, { error: { message: String(e?.message || e), type: 'server_error', code: 'internal' } });
  }
});

server.listen(PORT, HOST, () => {
  log({ event: 'listening', host: HOST, port: PORT, upstream: UPSTREAM, models: knownModels.size });
});
