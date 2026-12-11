// upstream.mjs — minimal MCP streamable-HTTP client for the AlterEgo server.
// One session, kept alive; re-initializes once on session loss.
import { readFileSync } from 'node:fs';

const REQUEST_TIMEOUT_MS = 30_000;
const MAX_BODY_BYTES = 16 * 1024 * 1024;

function readToken(path) {
  try {
    const token = readFileSync(path, 'utf8').trim();
    if (!token) throw new Error('empty');
    return token;
  } catch (e) {
    throw new Error(
      `upstream token unreadable at ${path} (${e?.code ?? e?.message ?? e}). ` +
      'Put the AlterEgo session token there before starting the gateway.',
    );
  }
}

/** Parse one SSE body into the first JSON-RPC response it carries. */
function parseSse(text) {
  const events = [];
  let data = [];
  for (const line of text.split('\n')) {
    if (line.startsWith('data:')) {
      data.push(line.slice(5).trim());
    } else if (line.trim() === '' && data.length) {
      events.push(data.join('\n'));
      data = [];
    }
  }
  if (data.length) events.push(data.join('\n'));
  for (const event of events) {
    try {
      const parsed = JSON.parse(event);
      if (parsed && (parsed.result !== undefined || parsed.error !== undefined)) return parsed;
    } catch { /* not a JSON event; keep looking */ }
  }
  return null;
}

export class Upstream {
  constructor(url, tokenFile) {
    this.url = url;
    this.token = readToken(tokenFile);
    this.sid = null;
    this.seq = 0;
  }

  async #post(body, { retryOnSessionLoss = true } = {}) {
    const headers = {
      'Content-Type': 'application/json',
      Accept: 'application/json, text/event-stream',
      Authorization: `Bearer ${this.token}`,
      'MCP-Protocol-Version': '2025-03-26',
    };
    if (this.sid) headers['Mcp-Session-Id'] = this.sid;

    const res = await fetch(this.url, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });

    const sid = res.headers.get('mcp-session-id');
    if (sid) this.sid = sid;

    // A lost session is the one failure worth one automatic retry.
    if ((res.status === 404 || res.status === 400) && this.sid && retryOnSessionLoss) {
      this.sid = null;
      await this.init();
      return this.#post(body, { retryOnSessionLoss: false });
    }
    if (!res.ok) {
      const detail = await res.text().catch(() => '');
      throw new Error(`upstream ${res.status} ${res.statusText}${detail ? `: ${detail.slice(0, 300)}` : ''}`);
    }

    const contentType = res.headers.get('content-type') ?? '';
    const text = await res.text();
    if (Buffer.byteLength(text) > MAX_BODY_BYTES) {
      throw new Error(`upstream response exceeds ${MAX_BODY_BYTES} bytes`);
    }
    if (!text.trim()) return null;
    if (contentType.includes('text/event-stream') || text.startsWith('event:') || text.startsWith('data:')) {
      return parseSse(text);
    }
    try {
      return JSON.parse(text);
    } catch {
      throw new Error(`upstream returned a non-JSON body (${contentType || 'no content-type'})`);
    }
  }

  async init() {
    const res = await this.#post({
      jsonrpc: '2.0',
      id: ++this.seq,
      method: 'initialize',
      params: {
        protocolVersion: '2025-03-26',
        capabilities: {},
        clientInfo: { name: 'codemode-gateway', version: '0.2' },
      },
    }, { retryOnSessionLoss: false });
    if (res?.error) throw new Error(`upstream initialize: ${JSON.stringify(res.error)}`);
    await this.#post({ jsonrpc: '2.0', method: 'notifications/initialized' }, { retryOnSessionLoss: false });
    return res?.result?.serverInfo ?? {};
  }

  async listTools() {
    const tools = [];
    let cursor;
    do {
      const res = await this.#post({
        jsonrpc: '2.0',
        id: ++this.seq,
        method: 'tools/list',
        params: cursor ? { cursor } : {},
      });
      if (res?.error) throw new Error(`tools/list: ${JSON.stringify(res.error)}`);
      tools.push(...(res?.result?.tools ?? []));
      cursor = res?.result?.nextCursor;
    } while (cursor);
    return tools;
  }

  async callTool(name, args) {
    const res = await this.#post({
      jsonrpc: '2.0',
      id: ++this.seq,
      method: 'tools/call',
      params: { name, arguments: args ?? {} },
    });
    if (res?.error) throw new Error(`tools/call ${name}: ${JSON.stringify(res.error)}`);
    const parts = res?.result?.content ?? [];
    const texts = parts.filter((p) => p.type === 'text').map((p) => p.text);
    // Most AlterEgo tools return one JSON text blob — hand the program the
    // parsed value when it parses, raw text otherwise.
    if (texts.length === 1) {
      try {
        const parsed = JSON.parse(texts[0]);
        // AlterEgo file reads wrap content in a {path, content, sha256}
        // envelope — hand the program the content itself.
        if (parsed && typeof parsed === 'object' && typeof parsed.content === 'string' && 'path' in parsed) {
          return parsed.content;
        }
        return parsed;
      } catch { return texts[0]; }
    }
    return texts;
  }
}
