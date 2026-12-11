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
//
// Known limitations:
//   - No true token streaming: one upstream response is replayed as SSE chunks.
//   - Images reach upstream only for models whose upstream `capabilities.input`
//     includes `image`, via `POST /api/session/{id}/prompt` file attachments
//     (`data:image/` URLs only, up to SHIM_MAX_IMAGES per request); image parts
//     are otherwise flattened to "[image]". Tools are denied on the image path and the model is told not
//     to call tools. Non-image requests keep `POST /api/session/{id}/generate`.
//   - Generation parameters are not passed through (the upstream v2 generate
//     endpoint exposes no temperature/max_tokens/etc.).

import { createServer } from 'node:http';
import { readFileSync, appendFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFile } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fetchModelCatalog } from './model-capabilities.mjs';
import {
  classifySessionCreateFailure, classifyUpstreamFailure, collectImages, flattenMessages,
  bearerAuthorized, isAllowedHost, isJsonContentType, isSafeToRetry, parseRequestTarget, parseToolCalls,
  validateChatBody,
} from './shim-lib.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const HOST = '127.0.0.1';
const PORT = 3460;
const UPSTREAM = 'http://127.0.0.1:4096';
// Default to this project's own OpenCode binary (../.opencode/bin/opencode).
const OPENCODE_BIN = process.env.OPENCODE_BIN || join(HERE, '..', '.opencode', 'bin', 'opencode');
const LOG_FILE = join(HERE, 'shim.log');
// Worst case (session create 30 s + generate) must stay under the client's
// 300 s stream idle timeout; the image path shares this one deadline across
// its /prompt POST and polling. Override with SHIM_GENERATE_TIMEOUT_MS.
const GENERATE_TIMEOUT_MS = (() => {
  const n = Number.parseInt(process.env.SHIM_GENERATE_TIMEOUT_MS || '', 10);
  return Number.isFinite(n) && n > 0 ? n : 240_000;
})();
const CORS_ORIGIN = process.env.SHIM_CORS_ORIGIN || '';
// Matches the profile's `maxRequestImages`; extra images are logged and dropped.
const MAX_IMAGES = Number.parseInt(process.env.SHIM_MAX_IMAGES || '50', 10);
// The profile allows 20 MiB images; leave headroom for the JSON envelope.
const MAX_BODY_BYTES = 24 * 1024 * 1024;
// Seconds a client is told to wait after an upstream rate limit or quota stop.
const RATE_LIMIT_RETRY_AFTER_S = Number.parseInt(process.env.SHIM_RATE_LIMIT_RETRY_AFTER || '60', 10);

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

// Inbound bearer (audit M3): the DSH lane sends `Authorization: Bearer
// $OPENCODE_API_KEY` (profile apiKeyEnv). Enforcement activates only when
// that key is seated in THIS service's environment; until then POSTs stay
// Host-only and the gap is logged once at startup. Seat the same value the
// profile uses, then restart the shim, to close the local-quota hole.
const INBOUND_KEY = process.env.OPENCODE_API_KEY || '';
if (!INBOUND_KEY) log({ event: 'inbound_auth_unconfigured', note: 'seat OPENCODE_API_KEY in the shim service env to enforce bearer on POST' });

// --- Model catalog -------------------------------------------------------
// The live OpenCode server catalog (`opencode models`) is authoritative when it
// answers; FALLBACK_MODELS is only used if that call fails. UNAVAILABLE_MODELS
// brackets ids the server still lists but that fail generation, so clients are
// not offered dead entries (remove an id here once the upstream recovers).
const FALLBACK_MODELS = [
  'subq-savant-1.4-free', 'seaglass-alpha-free', 'hy4-flash-free',
  'iceman-free', 'deepseek-v4.1-flash-free', 'nemotron-3.5-super-vl-free',
  'mimo-v2.6-flash-free', 'nemotron-3.5-lightning-free', 'big-pickle',
  'muse-ember-1.1-free', 'flint-v1.1-free',
];
const UNAVAILABLE_MODELS = new Set([
  'flint-40b-free', 'tidepool-alpha-free', 'tinsel-alpha-free',
]);
let knownModels = new Set(FALLBACK_MODELS);
// Per-model declared capabilities (input/output modalities, tools, status) as
// read from the upstream catalog. id -> { input, output, vision, image, ... }.
let modelCapabilities = new Map();

function listModelsCli() {
  return new Promise((resolve, reject) => {
    execFile(OPENCODE_BIN, ['models'], { timeout: 30_000 }, (err, stdout) => {
      if (err) { reject(err); return; }
      const ids = new Set();
      for (const line of String(stdout).split('\n')) {
        const m = line.trim().match(/^opencode\/(.+)$/);
        const id = m?.[1]?.trim();
        if (id) ids.add(id);
      }
      resolve(ids);
    });
  });
}

async function refreshCatalog() {
  // Primary source: the upstream catalog with declared capabilities.
  try {
    const { models, capabilities } = await fetchModelCatalog(UPSTREAM, AUTH);
    for (const [id, c] of Object.entries(capabilities)) modelCapabilities.set(id, c);
    const live = new Set();
    for (const id of models) if (!UNAVAILABLE_MODELS.has(id)) live.add(id);
    if (live.size === 0) { log({ event: 'catalog_refresh_empty' }); }
    else {
      knownModels = live;
      log({ event: 'catalog_refresh', count: live.size, source: 'api', vision: countBy(c => c.vision), image: countBy(c => c.image) });
    }
    return;
  } catch (e) {
    log({ event: 'catalog_refresh_http_failed', error: String(e?.message || e) });
  }
  // Fallback: plain id list from `opencode models` (no capability metadata).
  try {
    const ids = await listModelsCli();
    const live = new Set();
    for (const id of ids) if (!UNAVAILABLE_MODELS.has(id)) live.add(id);
    if (live.size === 0) { log({ event: 'catalog_refresh_empty' }); return; }
    knownModels = live;
    log({ event: 'catalog_refresh', count: live.size, source: 'cli' });
  } catch (e) {
    log({ event: 'catalog_refresh_failed', error: String(e?.message || e) });
  }
}

function countBy(pred) {
  let n = 0;
  for (const c of modelCapabilities.values()) if (pred(c)) n++;
  return n;
}
refreshCatalog();
setInterval(refreshCatalog, 10 * 60 * 1000).unref();

// --- Upstream helpers ----------------------------------------------------
async function upstream(path, { method = 'GET', body, timeoutMs = 30_000, signal } = {}) {
  const deadline = AbortSignal.timeout(timeoutMs);
  const res = await fetch(UPSTREAM + path, {
    method,
    headers: { Authorization: AUTH, 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: signal ? AbortSignal.any([signal, deadline]) : deadline,
  });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch {}
  return { status: res.status, json, text };
}

// Retry once, and only when the request provably never reached the upstream
// server (connection refused, DNS failure). Timeouts, aborts and resets are
// not retried: the upstream may already be generating, and a second POST
// would run the same generation twice. HTTP status responses never throw.
async function upstreamWithRetry(path, opts) {
  try {
    return await upstream(path, opts);
  } catch (e) {
    if (!isSafeToRetry(e) || opts?.signal?.aborted) throw e;
    log({ event: 'upstream_retry', path, error: String(e?.message || e) });
    await new Promise((r) => setTimeout(r, 500));
    return await upstream(path, opts);
  }
}

// --- HTTP layer ----------------------------------------------------------
function corsHeaders() {
  return CORS_ORIGIN ? { 'Access-Control-Allow-Origin': CORS_ORIGIN } : {};
}
function sendJson(res, status, obj, extraHeaders = {}) {
  const body = JSON.stringify(obj);
  res.writeHead(status, { 'Content-Type': 'application/json', ...extraHeaders, ...corsHeaders() });
  res.end(body);
}
function errorBody(message, code) {
  return { error: { message, type: 'invalid_request_error', code } };
}
class BodyTooLargeError extends Error {}
function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (c) => {
      size += c.length;
      if (size > MAX_BODY_BYTES) { reject(new BodyTooLargeError('request body too large')); req.pause(); return; }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

// Image-capable path: `/prompt` carries file attachments; `/generate` is
// text-only. We pin a session with tools denied and instruct no tool use, then
// poll for the completed assistant reply. Returns the same shape as `upstream`.
async function generateWithImages(sessionId, prompt, images, timeoutMs, signal) {
  // Names were generated by collectImages (extForUri); caller filenames never reach upstream.
  const files = images.map((img) => ({ uri: img.uri, name: img.name }));
  const tag = '[No tools may be called. Answer directly using the image(s).]\n\n';
  // One shared deadline for the /prompt POST and the polling below, so the
  // whole image path stays under timeoutMs instead of doubling it.
  const deadline = Date.now() + timeoutMs;
  const created = await upstreamWithRetry('/api/session/' + sessionId + '/prompt', {
    method: 'POST',
    body: { text: tag + prompt, files },
    timeoutMs,
    signal,
  });
  if (created.status !== 200) return created;

  while (Date.now() < deadline) {
    await new Promise((r) => setTimeout(r, 500));
    if (signal?.aborted) throw signal.reason ?? new Error('client disconnected');
    const remaining = deadline - Date.now();
    if (remaining <= 0) break;
    const msgs = await upstream('/api/session/' + sessionId + '/message', { timeoutMs: Math.min(30_000, remaining), signal });
    // Session deleted/expired upstream: stop polling a dead session.
    if (msgs.status === 404 || msgs.status === 410) {
      return { status: msgs.status, json: null, text: 'upstream session no longer exists (HTTP ' + msgs.status + ')' };
    }
    if (msgs.status !== 200 || !Array.isArray(msgs.json?.data)) continue;
    const asst = msgs.json.data.filter((m) => m?.type === 'assistant');
    const done = asst.findLast((m) => m?.time?.completed);
    if (!done) continue;
    if (done.error) {
      const emsg = typeof done.error === 'string' ? done.error : (done.error.message ?? JSON.stringify(done.error));
      return { status: 503, json: { error: done.error }, text: emsg };
    }
    const content = Array.isArray(done.content) ? done.content : [];
    const text = content.filter((c) => c?.type === 'text').map((c) => c.text ?? '').join('');
    return { status: 200, json: { data: { text } }, text };
  }
  return { status: 504, json: null, text: 'timeout waiting for assistant reply' };
}

let seq = 0;
async function handleChatCompletions(req, res) {
  const reqId = 'shim-' + Date.now().toString(36) + '-' + (++seq);
  if (!isJsonContentType(req.headers['content-type'])) {
    return sendJson(res, 415, errorBody('Content-Type must be application/json', 'unsupported_media_type'));
  }
  let raw;
  try { raw = await readBody(req); }
  catch (e) {
    if (e instanceof BodyTooLargeError) return sendJson(res, 413, errorBody('Request body exceeds ' + MAX_BODY_BYTES + ' bytes', 'body_too_large'));
    throw e;
  }
  let body;
  try { body = JSON.parse(raw); }
  catch { return sendJson(res, 400, errorBody('Request body is not valid JSON', 'bad_json')); }
  const shapeError = validateChatBody(body);
  if (shapeError) return sendJson(res, 400, errorBody(shapeError.message, shapeError.code));

  // Abort upstream work when the client goes away before the reply is sent.
  const clientGone = new AbortController();
  res.on('close', () => { if (!res.writableFinished) clientGone.abort(new Error('client disconnected')); });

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

  // Honor tool_choice before building the prompt and before parsing:
  // 'none' disables tool injection/parsing, an object with function.name
  // restricts the parsable set to that one tool, 'auto'/'required'/absent
  // keep the current behavior.
  const toolChoice = body.tool_choice;
  const forcedToolName =
    toolChoice && typeof toolChoice === 'object' &&
    typeof toolChoice.function?.name === 'string' ? toolChoice.function.name : null;
  const allowTools = toolChoice !== 'none';
  const known = new Set(
    (body.tools ?? [])
      .map((t) => t?.function?.name ?? (typeof t?.name === 'string' ? t.name : undefined))
      .filter(Boolean));
  if (forcedToolName) {
    known.clear();
    known.add(forcedToolName);
  }

  // Build the upstream prompt. Caller tool definitions are embedded
  // byte-identically (tools_forwarded hash == tools_received hash).
  let prompt = flattenMessages(body.messages);
  if (toolsJson && allowTools) {
    prompt += '\n\n# Caller-provided tools (verbatim)\n' +
      'The caller provided the following tool definitions, unchanged:\n\n' +
      toolsJson + '\n' +
      '--- end of caller-provided tools ---\n\n' +
      'If a tool is needed, answer with a JSON object of the form ' +
      '{"tool_call":{"name":<one of the names above>,"arguments":{...}}}. ' +
      'Never invent tools that are not in this list. ' +
      (forcedToolName
        ? 'Only the tool "' + forcedToolName + '" may be called; do not call any other tool. '
        : '') +
      'Rules: (1) When the user asks for something a tool can do - search, read, run, edit, check - ' +
      'you MUST emit the tool_call JSON in that same reply; describing what you will do instead of ' +
      'doing it is a failure. (2) Never end a reply with a promised next step ("Next I need to...", ' +
      '"Let me check...") unless the tool_call JSON for that step is in the same reply. ' +
      '(3) One short sentence before the JSON is fine. (4) When a tool result comes back, continue ' +
      'with the next tool_call until the task is finished, then give the final answer.';
    log({ event: 'tools_forwarded', id: reqId, sha256: sha256(toolsJson), embedded_verbatim: true });
  }

  // Images: when the request carries in-band images and the model declares
  // image input, route through `/prompt` (image attachments); text-only
  // models and text-only requests keep the lighter `/generate` path.
  const { images, skipped: imagesSkipped } = collectImages(body.messages, MAX_IMAGES);
  if (imagesSkipped > 0) log({ event: 'images_skipped', id: reqId, count: imagesSkipped, reason: 'not_data_url_or_over_cap', cap: MAX_IMAGES });
  const withImages = images.length > 0 && modelCapabilities.get(bare)?.image === true;
  if (images.length > 0 && !withImages) {
    log({ event: 'images_dropped', id: reqId, model: bare, count: images.length, reason: 'model_not_image_capable' });
  }

  const started = Date.now();
  let sessionId = null;
  inflight.add(clientGone);
  try {
    const created = await upstreamWithRetry('/api/session', {
      method: 'POST',
      signal: clientGone.signal,
      body: {
        model: { id: bare, providerID: 'opencode' },
        ...(withImages ? { permissions: [{ action: '*', resource: '*', effect: 'deny' }] } : {}),
      },
    });
    if (created.status !== 200 || !created.json?.data?.id) {
      const failure = classifySessionCreateFailure(created.status, created.text ?? '', RATE_LIMIT_RETRY_AFTER_S);
      log({ event: 'upstream_error', id: reqId, stage: 'create', status: created.status, mapped: failure.status, body: created.text.slice(0, 300) });
      return sendJson(res, failure.status, { error: { message: 'OpenCode server failed to create a session (HTTP ' + created.status + ')', type: failure.type, code: failure.code } }, failure.headers);
    }
    sessionId = created.json.data.id;

    const gen = withImages
      ? await generateWithImages(sessionId, prompt, images, GENERATE_TIMEOUT_MS, clientGone.signal)
      : await upstreamWithRetry('/api/session/' + sessionId + '/generate', {
          method: 'POST',
          body: { prompt },
          timeoutMs: GENERATE_TIMEOUT_MS,
          signal: clientGone.signal,
        });
    if (gen.status !== 200 || typeof gen.json?.data?.text !== 'string') {
      const failure = classifyUpstreamFailure(gen.status, gen.text ?? '', RATE_LIMIT_RETRY_AFTER_S);
      log({ event: 'upstream_error', id: reqId, stage: 'generate', status: gen.status, mapped: failure.status, body: (gen.text ?? '').slice(0, 300) });
      return sendJson(res, failure.status, { error: { message: 'OpenCode server generation failed (HTTP ' + gen.status + '): ' + (gen.text ?? '').slice(0, 200), type: failure.type, code: failure.code } }, failure.headers);
    }

    const text = gen.json.data.text;
    let parsedCalls = null;
    let proseText = text;
    if (allowTools) {
      const { calls, prose } = parseToolCalls(text, known, reqId);
      if (calls.length) {
        parsedCalls = calls;
        proseText = prose;
        log({ event: 'tool_calls_parsed', id: reqId, count: parsedCalls.length, names: parsedCalls.map(c => c.function.name) });
      }
    }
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
      res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive', ...corsHeaders() });
      const chunk = (delta, finish) => 'data: ' + JSON.stringify({
        id: completionId, object: 'chat.completion.chunk', created: createdTs, model: rawModel,
        choices: [{ index: 0, delta, finish_reason: finish }],
      }) + '\n\n';
      if (parsedCalls) {
        if (proseText) res.write(chunk({ role: 'assistant', content: proseText }, null));
        res.write(chunk({ role: 'assistant', tool_calls: parsedCalls }, null));
        res.write(chunk({}, 'tool_calls'));
      } else {
        res.write(chunk({ role: 'assistant', content: text }, null));
        res.write(chunk({}, 'stop'));
      }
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
        choices: [{ index: 0, message: parsedCalls ? { role: 'assistant', content: proseText || null, tool_calls: parsedCalls } : { role: 'assistant', content: text }, finish_reason: parsedCalls ? 'tool_calls' : 'stop' }],
        usage,
      });
    }
  } catch (e) {
    if (clientGone.signal.aborted) { log({ event: 'client_disconnected', id: reqId, ms: Date.now() - started }); return; }
    log({ event: 'upstream_exception', id: reqId, error: String(e?.message || e) });
    if (!res.headersSent) sendJson(res, 502, { error: { message: 'OpenCode server unreachable: ' + String(e?.message || e), type: 'upstream_error', code: 'upstream_unreachable' } });
    else res.end();
  } finally {
    inflight.delete(clientGone);
    if (sessionId) {
      const p = deleteSession(sessionId).catch(() => {});
      cleanups.add(p);
      p.finally(() => cleanups.delete(p));
    }
  }
}

// --- Lifecycle -------------------------------------------------------------
// In-flight request abort controllers and pending session-delete cleanups, so
// SIGTERM/SIGINT can abort work and await upstream cleanup before exiting.
const inflight = new Set();
const cleanups = new Set();
let shuttingDown = false;

// Delete the upstream session, retrying once on failure so a transient error
// does not leak a live session. 404/410 mean it is already gone.
async function deleteSession(sessionId) {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const r = await upstream('/api/session/' + sessionId, { method: 'DELETE', timeoutMs: 5_000 });
      if (r.status < 400 || r.status === 404 || r.status === 410) return;
    } catch {}
  }
  log({ event: 'session_delete_failed', session: sessionId });
}

async function shutdown(reason) {
  if (shuttingDown) return;
  shuttingDown = true;
  log({ event: 'shutdown', reason, inflight: inflight.size });
  server.close();
  for (const c of inflight) c.abort(new Error('shim shutting down'));
  // Aborted handlers run their finally (session delete); wait for both the
  // handlers and the deletes, bounded so shutdown always completes.
  const stopBy = Date.now() + 15_000;
  while (Date.now() < stopBy && (inflight.size > 0 || cleanups.size > 0)) {
    // Abort handlers that registered after the initial sweep (e.g. still
    // reading their request body when the signal arrived).
    for (const c of inflight) if (!c.signal.aborted) c.abort(new Error('shim shutting down'));
    await new Promise((r) => setTimeout(r, 100));
  }
  process.exit(0);
}
process.on('SIGTERM', () => { shutdown('SIGTERM').catch(() => process.exit(1)); });
process.on('SIGINT', () => { shutdown('SIGINT').catch(() => process.exit(1)); });

const server = createServer(async (req, res) => {
  if (shuttingDown) return sendJson(res, 503, errorBody('Shim is shutting down', 'shutting_down'));
  // Parse inside a guard: Node's HTTP parser accepts targets the WHATWG URL
  // parser rejects ('http://[::1', 'http://%'); answer 400, never crash.
  const url = parseRequestTarget(req.url, 'http://' + HOST + ':' + PORT);
  if (!url) {
    log({ event: 'bad_request_target', target: String(req.url ?? '').slice(0, 100) });
    return sendJson(res, 400, errorBody('Malformed request target', 'bad_request_target'));
  }
  // Only loopback Host names: a DNS-rebinding page cannot read responses.
  if (!isAllowedHost(req.headers.host, PORT)) {
    log({ event: 'host_rejected', host: String(req.headers.host ?? '').slice(0, 100), path: url.pathname });
    return sendJson(res, 421, errorBody('Misdirected request: Host must be 127.0.0.1:' + PORT + ' or localhost:' + PORT, 'bad_host'));
  }
  try {
    // Inbound bearer on quota-consuming POSTs (audit M3). GET discovery
    // endpoints stay Host-only; OPTIONS preflight is unaffected.
    if (req.method === 'POST' && INBOUND_KEY && !bearerAuthorized(req.headers.authorization, INBOUND_KEY)) {
      log({ event: 'auth_rejected', path: url.pathname });
      return sendJson(res, 401, errorBody('Unauthorized: bearer token required', 'unauthorized'));
    }
    if (req.method === 'OPTIONS' && CORS_ORIGIN) {
      res.writeHead(204, {
        'Access-Control-Allow-Origin': CORS_ORIGIN,
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        'Access-Control-Max-Age': '86400',
      });
      res.end();
      return;
    }
    if (req.method === 'GET' && url.pathname === '/health') {
      let up = false;
      try { const r = await upstream('/api/session'); up = r.status === 200; } catch {}
      return sendJson(res, 200, { ok: true, shim: 'opencode-shim', upstream: UPSTREAM, upstream_ok: up, models: knownModels.size });
    }
    if (req.method === 'GET' && (url.pathname === '/v1/models' || url.pathname === '/models')) {
      return sendJson(res, 200, {
        object: 'list',
        data: [...knownModels].sort().map((m) => {
          const caps = modelCapabilities.get(m) ?? { input: ['text'], output: ['text'], vision: false, image: false, tools: false };
          return {
            id: 'opencode/' + m,
            object: 'model',
            owned_by: 'opencode',
            capabilities: caps,
            input_modalities: caps.input ?? ['text'],
            output_modalities: caps.output ?? ['text'],
            vision: caps.vision === true,
          };
        }),
      });
    }
    if (req.method === 'GET' && (url.pathname === '/v1/capabilities' || url.pathname === '/capabilities')) {
      const ids = new Set([...knownModels, ...modelCapabilities.keys()]);
      return sendJson(res, 200, {
        object: 'list',
        data: [...ids].sort().map((m) => {
          const caps = modelCapabilities.get(m) ?? { input: ['text'], output: [], vision: false, image: false, tools: false };
          return {
            id: 'opencode/' + m,
            ...caps,
            id: 'opencode/' + m,
            name: caps.name ?? m,
            advertised: knownModels.has(m),
          };
        }),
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
server.on('error', (e) => {
  log({ event: 'listen_error', error: String(e?.message || e) });
  process.exit(1);
});
