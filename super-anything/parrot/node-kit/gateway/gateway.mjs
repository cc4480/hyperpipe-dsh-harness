// gateway.mjs — Code Mode gateway in front of an upstream MCP server
// (AlterEgo by default). Distro-agnostic: runs on any Linux host.
// The model sees exactly TWO tools:
//   search(query)   -> typed function stubs for matching tools
//   execute(program)-> runs JS in a sandbox where allowed tools are callable
//                      as typed async functions; only the return value returns.
// Speaks MCP streamable-HTTP (JSON) on POST /mcp, plus REST mirrors
// POST /search and POST /execute for testing, and GET /health.
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { authHeaderMatches } from './auth.mjs';
import { Upstream } from './upstream.mjs';
import { searchCatalog, stubFor } from './catalog.mjs';
import { Sandbox } from './sandbox.mjs';
import { AuditChain, verifyChain } from './audit.mjs';
import { loadNativeCatalog, loadEngagements, NativeRunner } from './native.mjs';

const PORT = Number(process.env.CODEMODE_PORT ?? 8091);
const UPSTREAM_URL = process.env.CODEMODE_UPSTREAM_URL ?? 'http://127.0.0.1:8765/mcp';
const TOKEN_FILE = process.env.CODEMODE_TOKEN_FILE ?? '/tmp/ae-cm/token.txt';
const AUDIT_LOG = process.env.CODEMODE_AUDIT_LOG ?? new URL('./audit.log', import.meta.url).pathname;
const DEFAULT_ALLOWED = ['list_dir', 'read_file', 'read_file_range', 'search_files', 'file_info'];
const ALLOWED = (process.env.CODEMODE_ALLOWED_TOOLS ?? DEFAULT_ALLOWED.join(','))
  .split(',').map((s) => s.trim()).filter(Boolean);
const NATIVE_CATALOG = process.env.CODEMODE_NATIVE_CATALOG ?? '';
const ENGAGEMENTS_FILE = process.env.CODEMODE_ENGAGEMENTS ?? '';
const GATEWAY_TOKEN_FILE = process.env.CODEMODE_GATEWAY_TOKEN_FILE ?? '';
const ENABLE_DESTRUCTIVE = process.env.CODEMODE_ENABLE_DESTRUCTIVE === '1';
const MAX_BODY_BYTES = 1024 * 1024;
const MAX_SEARCH_CAP = 50;
// Prefix for a native tool whose name collides with an upstream tool name
// (the upstream tool keeps the bare name). Configurable per node.
const TOOL_PREFIX = process.env.NODE_TOOL_PREFIX ?? 'node_';
const GATEWAY_TOKEN = GATEWAY_TOKEN_FILE ? readFileSync(GATEWAY_TOKEN_FILE, 'utf8').trim() : '';

// Fail closed: a gateway without a token is an unauthenticated execution
// service. Refuse to start rather than silently disabling auth.
if (!GATEWAY_TOKEN) {
  console.error(
    'codemode-gateway: no gateway token. Set CODEMODE_GATEWAY_TOKEN_FILE to a ' +
    'non-empty file (install.sh generates one) and restart. Refusing to run unauthenticated.',
  );
  process.exit(1);
}

/** Constant-time bearer comparison. */
export { authHeaderMatches };

// The exact model-facing surface — this is what token accounting measures.
export const CODEMODE_SURFACE = [
  'You have two tools. Use search to find capabilities, then execute to run them.',
  '',
  'async function search(args: { query: string; cap?: number }): Promise<string>',
  '  // Search the tool catalog. Returns typed function stubs for the best-matching tools.',
  '',
  'async function execute(args: { program: string }): Promise<string>',
  '  // Run a JavaScript program in a restricted context. Inside the program, each tool',
  '  // returned by search is callable as a typed async function (e.g. await read_file({ path })).',
  '  // Only the program\'s return value is returned to you — intermediate tool results',
  '  // stay inside the context. The context has no require, process, fetch, or fs.',
  '',
  'Native binaries installed on this host are called as run("name", ["arg", ...])',
  '(or tools["name"]([...])) and return { stdout, stderr, exit_code }. Every catalog',
  'entry is callable; the scope gate applies to any target outside this host, so an',
  'unverified target is denied before anything runs.',
].join('\n');

const GATEWAY_TOOLS = [
  {
    name: 'search',
    description: 'Search the tool catalog. Returns typed function stubs for the best-matching tools.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string' },
        cap: { type: 'integer', default: 10 },
      },
      required: ['query'],
    },
  },
  {
    name: 'execute',
    description:
      'Run a JavaScript program in a restricted context where allowed tools are callable as typed async functions. Only the program\'s return value is returned.',
    inputSchema: {
      type: 'object',
      properties: { program: { type: 'string' } },
      required: ['program'],
    },
  },
];

const upstream = new Upstream(UPSTREAM_URL, TOKEN_FILE);
await upstream.init();
const upstreamTools = await upstream.listTools();
const audit = new AuditChain(AUDIT_LOG);
let nativeTools = [];
let nativeRunner = null;
let nativeCollisions = [];
if (NATIVE_CATALOG) {
  const upstreamNames = new Set(upstreamTools.map((t) => t.name));
  nativeTools = loadNativeCatalog(NATIVE_CATALOG).map((t) => {
    if (!upstreamNames.has(t.name)) return t;
    nativeCollisions.push(t.name);
    // The upstream tool keeps the bare name; the native binary stays
    // callable under a prefixed alias so neither shadows the other.
    return { ...t, name: `${TOOL_PREFIX}${t.name}`, aliasOf: t.name };
  });
  nativeRunner = new NativeRunner({
    catalog: nativeTools, audit,
    engagementsFile: ENGAGEMENTS_FILE, enableDestructive: ENABLE_DESTRUCTIVE,
  });
}
const catalog = [...upstreamTools, ...nativeTools];
const sandbox = new Sandbox({ upstream, nativeRunner, allowedTools: ALLOWED, audit });
console.log(`codemode-gateway: upstream catalog = ${upstreamTools.length} tools; native catalog = ${nativeTools.length} tools; allowed set = [${ALLOWED.join(', ')}]`);

function searchCap(raw) {
  const n = Number(raw);
  if (!Number.isFinite(n)) return 10;
  return Math.min(MAX_SEARCH_CAP, Math.max(1, Math.trunc(n)));
}

async function doSearch(args) {
  const hits = searchCatalog(catalog, args?.query ?? '', searchCap(args?.cap));
  return hits.length
    ? hits.map((h) => h.stub).join('\n')
    : 'No matching tools. Try different keywords.';
}

async function doExecute(args) {
  const out = await sandbox.execute(String(args?.program ?? ''));
  if (!out.ok) throw new Error(out.error);
  return out.result;
}

async function handleRpc(body) {
  const { id, method, params } = body ?? {};
  const reply = (result) => ({ jsonrpc: '2.0', id, result });
  const fail = (code, message) => ({ jsonrpc: '2.0', id, error: { code, message } });
  switch (method) {
    case 'initialize':
      return reply({
        protocolVersion: '2025-03-26',
        capabilities: { tools: {} },
        serverInfo: { name: 'codemode-gateway', version: '0.2' },
      });
    case 'notifications/initialized':
      return null;
    case 'tools/list':
      return reply({ tools: GATEWAY_TOOLS });
    case 'tools/call': {
      const { name, arguments: args } = params ?? {};
      try {
        const text = name === 'search' ? await doSearch(args)
          : name === 'execute' ? await doExecute(args)
          : (() => { throw new Error(`unknown tool: ${name}`); })();
        return reply({ content: [{ type: 'text', text }], isError: false });
      } catch (e) {
        return reply({ content: [{ type: 'text', text: String(e?.message ?? e) }], isError: true });
      }
    }
    default:
      return fail(-32601, `method not found: ${method}`);
  }
}

function httpError(status, message) {
  return Object.assign(new Error(message), { status });
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    let settled = false;
    const fail = (err) => {
      if (settled) return;
      settled = true;
      reject(err);
    };
    req.on('data', (c) => {
      if (settled) return;
      size += c.length;
      if (size > MAX_BODY_BYTES) {
        fail(httpError(413, `request body exceeds ${MAX_BODY_BYTES} bytes`));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on('end', () => {
      if (settled) return;
      settled = true;
      resolve(Buffer.concat(chunks).toString('utf8'));
    });
    req.on('error', fail);
  });
}

function parseJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    throw httpError(400, 'invalid JSON body');
  }
}

const server = createServer(async (req, res) => {
  const send = (code, obj) => {
    if (res.headersSent) return;
    res.writeHead(code, { 'Content-Type': 'application/json' });
    res.end(obj === null ? '' : JSON.stringify(obj));
  };
  const authed = () => authHeaderMatches(req.headers.authorization, GATEWAY_TOKEN);
  try {
    if (req.method === 'GET' && req.url === '/health') {
      // Public and minimal: no tool names, counts, or configuration.
      return send(200, { ok: true, service: 'codemode-gateway', version: '0.2' });
    }
    if (req.method === 'GET' && req.url === '/status') {
      if (!authed()) return send(401, { error: 'unauthorized' });
      return send(200, {
        ok: true, service: 'codemode-gateway', version: '0.2',
        catalogTools: catalog.length, upstreamTools: upstreamTools.length,
        nativeTools: nativeTools.length, nativeCollisions, allowedTools: ALLOWED,
        tiers: nativeTools.reduce((acc, t) => {
          const key = t.tier ?? 'local';
          acc[key] = (acc[key] ?? 0) + 1;
          return acc;
        }, {}),
        authRequired: true, destructiveEnabled: ENABLE_DESTRUCTIVE,
        engagements: loadEngagements(ENGAGEMENTS_FILE).length,
      });
    }
    if (req.method === 'GET' && req.url === '/surface') {
      if (!authed()) return send(401, { error: 'unauthorized' });
      res.writeHead(200, { 'Content-Type': 'text/plain' });
      return res.end(CODEMODE_SURFACE);
    }
    if (req.method === 'GET' && req.url === '/full-catalog') {
      if (!authed()) return send(401, { error: 'unauthorized' });
      res.writeHead(200, { 'Content-Type': 'text/plain' });
      return res.end(catalog.map(stubFor).join('\n'));
    }
    if (req.method === 'GET' && req.url === '/audit/verify') {
      if (!authed()) return send(401, { error: 'unauthorized' });
      try {
        return send(200, verifyChain(AUDIT_LOG));
      } catch (e) {
        return send(500, { ok: false, error: String(e?.message ?? e) });
      }
    }
    if (req.method === 'POST' && req.url === '/mcp') {
      if (!authed()) return send(401, { error: 'unauthorized' });
      const out = await handleRpc(parseJson(await readBody(req)));
      return send(out === null ? 202 : 200, out);
    }
    if (req.method === 'POST' && req.url === '/search') {
      if (!authed()) return send(401, { error: 'unauthorized' });
      return send(200, { result: await doSearch(parseJson(await readBody(req))) });
    }
    if (req.method === 'POST' && req.url === '/execute') {
      if (!authed()) return send(401, { error: 'unauthorized' });
      const out = await sandbox.execute(String(parseJson(await readBody(req))?.program ?? ''));
      return send(200, out);
    }
    return send(404, { error: 'not found' });
  } catch (e) {
    return send(e?.status ?? 500, { error: String(e?.message ?? e) });
  }
});

server.requestTimeout = 120_000;
server.headersTimeout = 60_000;
server.listen(PORT, '127.0.0.1', () => {
  console.log(`codemode-gateway listening on http://127.0.0.1:${PORT} (POST /mcp, /search, /execute; GET /health, /status, /surface, /full-catalog, /audit/verify)`);
});

let shuttingDown = false;
for (const signal of ['SIGTERM', 'SIGINT']) {
  process.on(signal, () => {
    if (shuttingDown) process.exit(1);
    shuttingDown = true;
    console.log(`codemode-gateway: ${signal} received, closing`);
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(1), 10_000).unref();
  });
}
