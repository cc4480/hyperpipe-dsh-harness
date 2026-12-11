// Pure helpers for the OpenCode shim. Kept free of I/O so they can be unit
// tested (`node --test opencode-shim/`) without a running upstream.

import { createHash, timingSafeEqual } from 'node:crypto';

// --- Request admission ---------------------------------------------------

/**
 * True when the Host header names this shim on loopback. Rejecting anything
 * else blocks DNS-rebinding pages from reading responses.
 * @param {string | undefined} host - the request's Host header.
 * @param {number} port - the port the shim listens on.
 */
export function isAllowedHost(host, port) {
  if (typeof host !== 'string' || host === '') return false;
  const allowed = new Set([
    `127.0.0.1:${port}`, `localhost:${port}`, `[::1]:${port}`,
  ]);
  return allowed.has(host.toLowerCase());
}

/**
 * True when a POST body is declared as JSON. Browsers can send `text/plain`
 * cross-site without a preflight; requiring JSON forces a CORS preflight,
 * which this shim never grants unless SHIM_CORS_ORIGIN is set.
 * @param {string | undefined} contentType - the request's Content-Type header.
 */
export function isJsonContentType(contentType) {
  if (typeof contentType !== 'string') return false;
  const media = contentType.split(';')[0].trim().toLowerCase();
  return media === 'application/json' || media.endsWith('+json');
}

/**
 * Parse a request target against the shim's own base URL. Returns null for
 * malformed targets (e.g. 'http://[::1' or 'http://%') that Node's HTTP parser
 * accepts but the WHATWG URL parser rejects, so the server can answer 400
 * instead of crashing on an unhandled rejection.
 * @param {string | undefined} target - req.url from the HTTP server.
 * @param {string} base - base URL of this shim.
 * @returns {URL | null}
 */
export function parseRequestTarget(target, base) {
  try { return new URL(target, base); } catch { return null; }
}

/**
 * Validate the shape of a parsed /v1/chat/completions body. Returns null when
 * acceptable, else a clean client-facing error (never raw exception text).
 * @param {unknown} body - result of JSON.parse on the request body.
 * @returns {{ message: string, code: string } | null}
 */
export function validateChatBody(body) {
  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    return { message: 'Request body must be a JSON object', code: 'bad_body' };
  }
  if (!Array.isArray(body.messages)) {
    return { message: 'messages must be an array of chat messages', code: 'bad_messages' };
  }
  if (body.tools != null && !Array.isArray(body.tools)) {
    return { message: 'tools must be an array when present', code: 'bad_tools' };
  }
  return null;
}

// --- Prompt flattening ---------------------------------------------------

/** Flatten one message's content to plain text; image parts become "[image]". */
export function contentToText(content) {
  if (typeof content === 'string') return content;
  if (Array.isArray(content)) {
    return content.map((p) => {
      if (typeof p === 'string') return p;
      if (p?.type === 'text') return p.text ?? '';
      if (p?.type === 'image_url' || p?.type === 'image' || p?.type === 'input_image') return '[image]';
      return JSON.stringify(p);
    }).join('');
  }
  return content == null ? '' : JSON.stringify(content);
}

/**
 * Collect in-band images so vision-capable models can receive them. Only
 * `data:image/...` URIs are forwarded: remote, `file:` and other schemes stay
 * as "[image]" in the text, so a request can never make the upstream server
 * attach a local file. Attachment names are ALWAYS generated from the data
 * URI's MIME type; caller-supplied filenames are ignored entirely (they could
 * carry path traversal like '../../../etc/cron.d/x').
 * @param {unknown[]} messages - OpenAI-style chat messages.
 * @param {number} maxImages - images kept, in message order.
 * @returns {{ images: {uri: string, name: string}[], skipped: number }}
 */
/** Generate a safe attachment filename from a data URI's MIME type. */
export function extForUri(uri, i) {
  const m = uri.match(/^data:(image\/[a-zA-Z0-9.+-]+);/);
  const mime = m?.[1] ?? 'image/png';
  const sub = mime.split('/')[1] ?? 'png';
  const ext = sub === 'jpeg' ? 'jpg' : sub === 'svg+xml' ? 'svg' : sub;
  return 'image-' + (i + 1) + '.' + ext;
}

export function collectImages(messages, maxImages) {
  const images = [];
  let skipped = 0;
  const push = (uri) => {
    if (typeof uri !== 'string' || !uri) return;
    if (!uri.startsWith('data:image/')) { skipped++; return; }
    if (images.length < maxImages) images.push({ uri, name: extForUri(uri, images.length) });
    else skipped++;
  };
  for (const msg of messages ?? []) {
    const content = msg?.content;
    if (!Array.isArray(content)) continue;
    for (const p of content) {
      if (p == null || typeof p !== 'object') continue;
      if (p.type === 'image_url') push(typeof p.image_url === 'string' ? p.image_url : p.image_url?.url);
      else if (p.type === 'input_image') push(p.image_url ?? p.url ?? p.data);
      else if (p.type === 'image') {
        if (p.data && p.mime) push('data:' + p.mime + ';base64,' + p.data);
        else push(p.url ?? p.uri ?? p.source?.uri);
      } else if (p.type === 'file' && typeof p.file?.file_data === 'string') push(p.file.file_data);
    }
  }
  return { images, skipped };
}

// Line starts the flattened transcript uses as role markers. Leading
// whitespace is matched too, so an indented label cannot pose as a turn.
const ROLE_LABEL = /^([ \t]*)(System|User|Assistant|Tool result|Assistant called tool)(?=[ :(])/gm;

/**
 * Quote role labels at line starts inside tool output, so a tool result that
 * contains "\n\nUser: ..." cannot pose as a real user turn in the flattened
 * prompt. Only the label line gets a "› " prefix; other text is unchanged.
 * @param {string} text - tool result text.
 */
export function quoteRoleLabels(text) {
  return text.replace(ROLE_LABEL, '$1› $2');
}

// Reserved turn labels. An unknown role colliding with one of these is quoted
// so it cannot pose as a real turn in the flattened transcript.
const RESERVED_ROLE = /^(system|user|assistant|tool|tool result|assistant called tool)$/i;

/**
 * Sanitize an unknown message role before it becomes a transcript label:
 * strip newlines/tabs and colons, and quote anything that collides with a
 * reserved label. Empty results become 'unknown'.
 * @param {unknown} role - the role value from the request.
 */
export function sanitizeRoleLabel(role) {
  const s = String(role ?? '').replace(/[\r\n\t]+/g, ' ').replace(/:/g, '').trim();
  if (!s) return 'unknown';
  return RESERVED_ROLE.test(s) ? '"' + s + '"' : s;
}

/** Flatten an OpenAI messages array into one plain-text prompt. */
export function flattenMessages(messages) {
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
      lines.push('Tool result (' + name + '): ' + quoteRoleLabels(contentToText(msg.content)));
    } else {
      lines.push(sanitizeRoleLabel(role) + ': ' + contentToText(msg.content));
    }
  }
  return lines.join('\n\n');
}

// --- Tool-call parsing ---------------------------------------------------

// Fenced blocks tagged with a programming language hold code or examples, not
// calls. Untagged fences and JSON-ish tags still count as call carriers.
const CODE_FENCE_LANGS = new Set([
  'js', 'javascript', 'jsx', 'ts', 'typescript', 'tsx', 'py', 'python', 'sh', 'bash', 'zsh',
  'shell', 'console', 'yaml', 'yml', 'toml', 'html', 'xml', 'css', 'go', 'rust', 'rs', 'java',
  'kotlin', 'c', 'cpp', 'c++', 'cs', 'csharp', 'ruby', 'rb', 'php', 'swift', 'sql', 'lua',
  'powershell', 'ps1', 'diff', 'patch', 'svelte', 'vue', 'markdown', 'md', 'text', 'txt',
]);

/** Character ranges [start, end) of fenced blocks tagged with a code language. */
export function codeFenceRanges(text) {
  const ranges = [];
  const fence = /^([ \t]*)(`{3,}|~{3,})[ \t]*([^\s`]*)[^\n]*\n/gm;
  let m;
  while ((m = fence.exec(text)) !== null) {
    const marker = m[2];
    const lang = m[3].toLowerCase();
    const bodyStart = m.index + m[0].length;
    const close = new RegExp('^[ \\t]*' + marker[0] + '{' + marker.length + ',}[ \\t]*$', 'm');
    close.lastIndex = 0;
    const rest = text.slice(bodyStart);
    const c = close.exec(rest);
    const end = c ? bodyStart + c.index + c[0].length : text.length;
    if (CODE_FENCE_LANGS.has(lang)) ranges.push([m.index, end]);
    fence.lastIndex = end;
  }
  return ranges;
}

/** End index of the balanced JSON-ish object/array starting at `start`, or -1. */
function balancedEnd(text, start) {
  const open = text[start];
  if (open !== '{' && open !== '[') return -1;
  const close = open === '{' ? '}' : ']';
  let depth = 0, inStr = false, esc = false;
  for (let j = start; j < text.length; j++) {
    const ch = text[j];
    if (inStr) { if (esc) esc = false; else if (ch === '\\') esc = true; else if (ch === '"') inStr = false; continue; }
    if (ch === '"') inStr = true;
    else if (ch === open) depth++;
    else if (ch === close) { depth--; if (depth === 0) return j; }
  }
  return -1;
}

/** Normalize one parsed object into candidate calls, or null when it is not a call. */
function callsOf(obj) {
  if (obj === null || typeof obj !== 'object' || Array.isArray(obj)) return null;
  let raw = obj.tool_calls ?? (obj.tool_call ? [obj.tool_call] : null);
  if (!raw && typeof obj.name === 'string') raw = [{ name: obj.name, arguments: obj.arguments ?? obj.parameters ?? {} }];
  if (!raw && typeof obj.tool === 'string') raw = [{ name: obj.tool, arguments: obj.arguments ?? obj.parameters ?? {} }];
  if (!Array.isArray(raw) || raw.length === 0) return null;
  return raw.map((c) => {
    const fn = c?.function && typeof c.function === 'object' ? c.function : c;
    const nm = typeof fn?.name === 'string' ? fn.name.replace(/^functions\./, '') : '';
    let args = fn?.arguments ?? fn?.parameters ?? {};
    if (typeof args === 'string') { try { args = JSON.parse(args); } catch { args = { input: args }; } }
    return { name: nm, args };
  });
}

/**
 * Find tool calls a model wrote as JSON in its reply text.
 *
 * Accepted shapes: `{"tool_call": {...}}`, `{"tool_calls": [...]}`,
 * `{"name": ..., "arguments": ...}` and `{"tool": ..., "arguments": ...}`, with
 * every named tool in `known`. Objects inside fenced blocks tagged with a
 * programming language are ignored. A JSON object that is not a call, a
 * balanced JSON array (example/wrapper lists), and an invalid JSON shell are
 * each skipped whole to their balanced end, so call-shaped fragments nested
 * inside configs, examples or malformed wrappers are never executed.
 * @param {string} text - the model's reply.
 * @param {Set<string>} known - tool names the caller offered.
 * @param {string} idPrefix - prefix for generated call ids.
 * @returns {{ calls: object[], prose: string }}
 */
export function parseToolCalls(text, known, idPrefix) {
  const found = [];
  const spans = [];
  const skip = codeFenceRanges(text);
  const inSkipped = (i) => skip.some(([s, e]) => i >= s && i < e);
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch !== '{' && ch !== '[') continue;
    if (inSkipped(i)) continue;
    const end = balancedEnd(text, i);
    if (end < 0) continue;
    // Arrays are example/wrapper lists, never calls. Objects that fail
    // JSON.parse are invalid shells; both are skipped to their balanced end
    // so their interior is never re-scanned for call-shaped fragments.
    let obj = null;
    if (ch === '{') { try { obj = JSON.parse(text.slice(i, end + 1)); } catch {} }
    if (obj !== null) {
      const norm = callsOf(obj);
      if (norm && norm.every((c) => c.name && known.has(c.name))) {
        for (const c of norm) {
          found.push({ id: 'call_' + idPrefix + '_' + found.length, type: 'function', function: { name: c.name, arguments: JSON.stringify(c.args) } });
        }
        spans.push([i, end + 1]);
      }
    }
    // Valid call, non-call JSON, invalid shell or array: never re-scanned.
    i = end;
  }
  let prose = text;
  for (let k = spans.length - 1; k >= 0; k--) prose = prose.slice(0, spans[k][0]) + prose.slice(spans[k][1]);
  prose = prose.replace(/```(?:json)?\s*```/g, '').trim();
  return { calls: found, prose };
}

// --- Upstream failures ---------------------------------------------------

const RATE_LIMIT_TEXT = /usage limit|rate.?limit|too many requests|quota|free usage/i;

/**
 * Map an upstream failure to the status the client should see. Rate limits and
 * quota exhaustion become 429 with Retry-After so clients back off instead of
 * retrying immediately; everything else stays a 502.
 * @param {number} status - upstream HTTP status.
 * @param {string} text - upstream body text.
 * @param {number} retryAfterSeconds - Retry-After value for rate limits.
 */
export function classifyUpstreamFailure(status, text, retryAfterSeconds) {
  if (status === 429 || ((status === 503 || status === 402 || status === 403) && RATE_LIMIT_TEXT.test(text ?? ''))) {
    return { status: 429, code: 'rate_limited', type: 'rate_limit_error', headers: { 'Retry-After': String(retryAfterSeconds) } };
  }
  return { status: 502, code: 'upstream_generate_failed', type: 'upstream_error', headers: {} };
}

/**
 * Failure mapping for session-create responses: rate limits/quota stops become
 * 429 with Retry-After exactly like generate failures; other failures keep the
 * stage-specific create code instead of a hardcoded 502 body.
 * @param {number} status - upstream HTTP status.
 * @param {string} text - upstream body text.
 * @param {number} retryAfterSeconds - Retry-After value for rate limits.
 */
export function classifySessionCreateFailure(status, text, retryAfterSeconds) {
  const f = classifyUpstreamFailure(status, text, retryAfterSeconds);
  return f.status === 429 ? f : { ...f, code: 'upstream_create_failed' };
}

/**
 * True only for failures where the request never reached the upstream server,
 * so a retry cannot run a generation twice. Timeouts, aborts and resets are
 * never retried.
 * @param {unknown} error - what fetch threw.
 */
export function isSafeToRetry(error) {
  const code = error?.cause?.code ?? error?.code;
  return code === 'ECONNREFUSED' || code === 'ENOTFOUND' || code === 'EAI_AGAIN';
}

/**
 * True when an Authorization header carries `Bearer <expected>` (audit M3).
 * Constant-time compare over sha256 digests, so neither token length nor
 * content leaks through timing. An empty expected means enforcement is
 * unconfigured; the caller decides the fail-open policy, never this helper.
 * @param {string | undefined} header - the request's Authorization header.
 * @param {string} expected - the seated API key, or '' when unconfigured.
 */
export function bearerAuthorized(header, expected) {
  if (!expected || typeof header !== 'string') return false;
  const m = /^Bearer\s+(.+)$/i.exec(header.trim());
  if (!m) return false;
  const a = createHash('sha256').update(m[1]).digest();
  const b = createHash('sha256').update(expected).digest();
  return timingSafeEqual(a, b);
}
