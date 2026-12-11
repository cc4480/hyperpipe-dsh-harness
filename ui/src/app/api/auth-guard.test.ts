/**
 * AUDIT N2/N4/XFF guard tests: the shared in-handler authorization
 * (lib/app-remote-access.ts) must reject unpaired LAN/tailnet callers,
 * accept loopback and paired-session callers, and fail closed when the
 * app server bind is widened. Route-level checks cover every guarded
 * handler; harness-link must never return the log-scraped launch token.
 * All store/secret material lives in a fresh temp dir — never the real one.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createHash, createHmac, randomBytes } from 'node:crypto';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync, unlinkSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { NextRequest } from 'next/server';

// --- heavy route dependencies are mocked; the guard must answer before them ---
const freshData = () => ({ threads: [] as unknown[], messages: {} as Record<string, unknown[]>, artifacts: [] as unknown[], workspaces: [] as unknown[] });
vi.mock('@/lib/workspaceStore', () => ({ withWorkspaces: (fn: (d: unknown) => unknown) => Promise.resolve(fn(freshData())) }));
vi.mock('@/lib/store', () => ({ withStore: (fn: (d: unknown) => unknown) => Promise.resolve(fn(freshData())) }));
vi.mock('@/lib/tokenRunsStore', () => ({
  listTokenRuns: vi.fn(async () => []),
  appendTokenRun: vi.fn(async () => []),
  clearTokenRuns: vi.fn(async () => {}),
}));
vi.mock('@/lib/hyperpipe', () => ({ getHyperPipeStatus: vi.fn(async () => ({ ok: true })) }));
vi.mock('@/lib/llm-config', () => ({
  getLlmConfig: vi.fn(() => ({ providerName: 'Test', model: 'test-model', keyNames: null, baseUrl: undefined, keySource: 'env' })),
  hasLlmConfig: vi.fn(() => true),
}));
vi.mock('@/lib/harnessRpc', () => ({
  harnessRpc: vi.fn(async () => ({ ok: true, value: {} })),
  harnessUrl: vi.fn(() => new URL('http://127.0.0.1:3080/')),
}));
vi.mock('@/lib/harness', () => ({ ensureStudioSession: vi.fn(async () => ({ materialized: false })) }));
vi.mock('@/lib/super-anything', () => ({
  SuperagentBridgeError: class extends Error { status = 502; },
  redactSuperagentText: (s: string) => s,
  sanitizeSuperagentError: (e: unknown) => (e instanceof Error ? e.message : String(e)),
  superagentCall: vi.fn(async () => ({})),
  superagentStatus: vi.fn(async () => ({})),
  superagentTools: vi.fn(async () => []),
  superagentWork: vi.fn(async () => ({})),
  getAutonomySnapshot: vi.fn(async () => ({ mode: 'observe', queue: { pending: 0 }, bridge: { configured: false } })),
  updateAutonomyAction: vi.fn(async () => ({ ok: true })),
  getGatewayStatus: vi.fn(async () => ({ ok: true })),
  listCapabilities: vi.fn(() => ({ apps: [], totals: { apps: 0, entries: 0, unique: 0 } })),
}));

import { isAuthorizedApiRequest, isLoopbackRequest, hasAppSessionCookie } from '@/lib/app-remote-access';
import { GET as threadsGET, POST as threadsPOST } from './threads/route';
import { PATCH as threadPATCH, DELETE as threadDELETE } from './threads/[id]/route';
import { GET as messagesGET, PUT as messagesPUT } from './threads/[id]/messages/route';
import { GET as artifactsGET } from './artifacts/route';
import { GET as artifactGET, PATCH as artifactPATCH, DELETE as artifactDELETE } from './artifacts/[id]/route';
import { GET as runsGET, POST as runsPOST, DELETE as runsDELETE } from './token-runs/route';
import { GET as hyperpipeGET } from './hyperpipe/route';
import { GET as statusGET } from './status/route';
import { GET as autonomyGET, POST as autonomyPOST } from './autonomy/route';
import { GET as superagentGET, POST as superagentPOST } from './superagent/route';
import { GET as studioGET } from './harness/studio-session/route';
import { GET as exportGET, HEAD as exportHEAD } from './harness/export/route';
import { GET as linkGET } from './harness-link/route';
import { GET as pairingGET, POST as pairingPOST, DELETE as pairingDELETE } from './remote-access/route';

const LOOP = '127.0.0.1';
const LAN = '192.168.1.50';
const TAILNET = '100.87.170.35';
const SESSION_ID = 'guard-test-session';

let tmp: string;
let sessionHash: string;
let pairedCookie: string;

function ask(urlPath: string, opts: { ip?: string; cookie?: string; method?: string; body?: unknown } = {}): Request {
  const headers: Record<string, string> = {};
  if (opts.ip !== undefined) headers['x-forwarded-for'] = opts.ip;
  if (opts.cookie !== undefined) headers.cookie = opts.cookie;
  const init: RequestInit = { method: opts.method ?? 'GET', headers };
  if (opts.body !== undefined) {
    headers['content-type'] = 'application/json';
    init.body = JSON.stringify(opts.body);
  }
  return new Request(`http://localhost${urlPath}`, init);
}

const ctx = { params: Promise.resolve({ id: 'x' }) };

// The remote-access handlers take NextRequest (DELETE reads request.nextUrl).
function nextAsk(urlPath: string, opts: { ip?: string; cookie?: string; method?: string; body?: unknown } = {}): NextRequest {
  const headers: Record<string, string> = {};
  if (opts.ip !== undefined) headers['x-forwarded-for'] = opts.ip;
  if (opts.cookie !== undefined) headers.cookie = opts.cookie;
  const init: { method: string; headers: Record<string, string>; body?: string } = { method: opts.method ?? 'GET', headers };
  if (opts.body !== undefined) {
    headers['content-type'] = 'application/json';
    init.body = JSON.stringify(opts.body);
  }
  return new NextRequest(`http://localhost${urlPath}`, init);
}

function seedSession(expiresAt: number): void {
  writeFileSync(path.join(tmp, 'app-remote-access.json'), JSON.stringify({
    tokens: {},
    sessions: { [sessionHash]: { createdAt: Date.now(), expiresAt } },
  }));
}

beforeEach(() => {
  tmp = mkdtempSync(path.join(os.tmpdir(), 'sa-auth-guard-'));
  vi.stubEnv('STUDIO_DATA_DIR', tmp);
  vi.stubEnv('HOSTNAME', '127.0.0.1');
  const secret = randomBytes(32);
  writeFileSync(path.join(tmp, 'app-remote-secret'), secret.toString('hex'));
  const sig = createHmac('sha256', secret).update(SESSION_ID).digest('base64url');
  pairedCookie = `anything-session=${SESSION_ID}.${sig}`;
  sessionHash = createHash('sha256').update(SESSION_ID).digest('hex');
  seedSession(Date.now() + 3_600_000);
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
  rmSync(tmp, { recursive: true, force: true });
});

describe('shared guard decision (lib/app-remote-access)', () => {
  it('accepts loopback forwarded addresses without a cookie', () => {
    for (const ip of [LOOP, '::1', '::ffff:127.0.0.1']) {
      expect(isAuthorizedApiRequest(ask('/api/status', { ip }))).toBe(true);
    }
  });
  it('rejects unpaired LAN and tailnet callers', () => {
    expect(isAuthorizedApiRequest(ask('/api/status', { ip: LAN }))).toBe(false);
    expect(isAuthorizedApiRequest(ask('/api/status', { ip: TAILNET }))).toBe(false);
  });
  it('accepts a paired-session cookie from LAN and tailnet', () => {
    expect(isAuthorizedApiRequest(ask('/api/status', { ip: LAN, cookie: pairedCookie }))).toBe(true);
    expect(isAuthorizedApiRequest(ask('/api/status', { ip: TAILNET, cookie: pairedCookie }))).toBe(true);
  });
  it('rejects an expired paired session', () => {
    seedSession(Date.now() - 1000);
    expect(isAuthorizedApiRequest(ask('/api/status', { ip: LAN, cookie: pairedCookie }))).toBe(false);
  });
  it('rejects a tampered cookie signature', () => {
    const bad = pairedCookie.slice(0, -2) + 'xx';
    expect(isAuthorizedApiRequest(ask('/api/status', { ip: LAN, cookie: bad }))).toBe(false);
  });
  it('rejects every cookie when the gate secret does not exist (fail-safe)', () => {
    unlinkSync(path.join(tmp, 'app-remote-secret'));
    expect(hasAppSessionCookie(pairedCookie)).toBe(false);
    expect(isAuthorizedApiRequest(ask('/api/status', { ip: LAN, cookie: pairedCookie }))).toBe(false);
  });
  it('fails closed on a spoofed loopback claim when the bind is widened', () => {
    vi.stubEnv('HOSTNAME', '0.0.0.0');
    vi.stubEnv('NODE_ENV', 'production');
    expect(isLoopbackRequest(ask('/api/status', { ip: LOOP }))).toBe(false);
    expect(isAuthorizedApiRequest(ask('/api/status', { ip: LOOP }))).toBe(false);
    expect(isAuthorizedApiRequest(ask('/api/status', { ip: LAN, cookie: pairedCookie }))).toBe(true);
  });
  it('fails closed in production when HOSTNAME is unset', () => {
    vi.stubEnv('HOSTNAME', '');
    vi.stubEnv('NODE_ENV', 'production');
    expect(isAuthorizedApiRequest(ask('/api/status', { ip: LOOP }))).toBe(false);
  });
  it('treats an unset HOSTNAME outside production as the pinned dev loopback bind', () => {
    vi.stubEnv('HOSTNAME', '');
    vi.stubEnv('NODE_ENV', 'development');
    expect(isAuthorizedApiRequest(ask('/api/status', { ip: LOOP }))).toBe(true);
  });
  it('does not trust a missing forwarded address', () => {
    expect(isAuthorizedApiRequest(ask('/api/status'))).toBe(false);
  });
  it('judges the first forwarded entry, not a later loopback claim', () => {
    expect(isAuthorizedApiRequest(ask('/api/status', { ip: `${LAN}, ${LOOP}` }))).toBe(false);
  });
});

describe('route handlers refuse unpaired LAN/tailnet with 401 (AUDIT N2)', () => {
  const cases: Array<[string, () => Promise<Response>]> = [
    ['threads GET', () => threadsGET(ask('/api/threads', { ip: LAN }))],
    ['threads POST', () => threadsPOST(ask('/api/threads', { ip: LAN, method: 'POST', body: {} }))],
    ['thread PATCH', () => threadPATCH(ask('/api/threads/x', { ip: LAN, method: 'PATCH', body: {} }), ctx)],
    ['thread DELETE', () => threadDELETE(ask('/api/threads/x', { ip: LAN, method: 'DELETE' }), ctx)],
    ['messages GET', () => messagesGET(ask('/api/threads/x/messages', { ip: LAN }), ctx)],
    ['messages PUT', () => messagesPUT(ask('/api/threads/x/messages', { ip: LAN, method: 'PUT', body: { messages: [] } }), ctx)],
    ['artifacts GET', () => artifactsGET(ask('/api/artifacts', { ip: LAN }))],
    ['artifact GET', () => artifactGET(ask('/api/artifacts/x', { ip: LAN }), ctx)],
    ['artifact PATCH', () => artifactPATCH(ask('/api/artifacts/x', { ip: LAN, method: 'PATCH', body: {} }), ctx)],
    ['artifact DELETE', () => artifactDELETE(ask('/api/artifacts/x', { ip: LAN, method: 'DELETE' }), ctx)],
    ['token-runs GET', () => runsGET(ask('/api/token-runs', { ip: LAN }))],
    ['token-runs POST', () => runsPOST(ask('/api/token-runs', { ip: LAN, method: 'POST', body: {} }))],
    ['token-runs DELETE', () => runsDELETE(ask('/api/token-runs', { ip: LAN, method: 'DELETE' }))],
    ['hyperpipe GET', () => hyperpipeGET(ask('/api/hyperpipe', { ip: LAN }))],
    ['status GET', () => statusGET(ask('/api/status', { ip: LAN }))],
    ['autonomy GET', () => autonomyGET(ask('/api/autonomy', { ip: LAN }))],
    ['autonomy POST', () => autonomyPOST(ask('/api/autonomy', { ip: LAN, method: 'POST', body: { type: 'tick' } }))],
    ['superagent GET', () => superagentGET(ask('/api/superagent', { ip: LAN }))],
    ['superagent POST', () => superagentPOST(ask('/api/superagent', { ip: LAN, method: 'POST', body: { action: 'pause' } }))],
    ['studio-session GET', () => studioGET(ask('/api/harness/studio-session?threadId=t', { ip: LAN }))],
    ['export GET', () => exportGET(ask('/api/harness/export?sessionId=s', { ip: LAN }))],
    ['export HEAD', () => exportHEAD(ask('/api/harness/export?sessionId=s', { ip: LAN, method: 'HEAD' }))],
    ['harness-link GET', () => linkGET(ask('/api/harness-link', { ip: TAILNET }))],
  ];
  for (const [name, run] of cases) {
    it(`${name} -> 401 unauthorized, no-store`, async () => {
      const res = await run();
      expect(res.status).toBe(401);
      expect(res.headers.get('cache-control')).toBe('no-store');
      expect(await res.json()).toEqual({ error: 'unauthorized' });
    });
  }
  it('selfcheck GET -> 401 (fresh import so its store path stays in the temp dir)', async () => {
    const { GET } = await import('./selfcheck/route');
    const res = await GET(ask('/api/selfcheck', { ip: LAN }));
    expect(res.status).toBe(401);
    expect(await res.json()).toEqual({ error: 'unauthorized' });
  });
});

describe('loopback and paired callers still pass (no local breakage)', () => {
  it('threads GET answers 200 for loopback and for a paired LAN cookie', async () => {
    const local = await threadsGET(ask('/api/threads', { ip: LOOP }));
    expect(local.status).toBe(200);
    expect(await local.json()).toEqual({ threads: [] });
    const paired = await threadsGET(ask('/api/threads', { ip: LAN, cookie: pairedCookie }));
    expect(paired.status).toBe(200);
  });
  it('read routes answer past the guard for loopback', async () => {
    expect((await runsGET(ask('/api/token-runs', { ip: LOOP }))).status).toBe(200);
    expect((await hyperpipeGET(ask('/api/hyperpipe', { ip: LOOP }))).status).toBe(200);
    expect((await artifactsGET(ask('/api/artifacts', { ip: LOOP }))).status).toBe(200);
    expect((await messagesGET(ask('/api/threads/x/messages', { ip: LOOP }), ctx)).status).toBe(200);
    expect((await statusGET(ask('/api/status', { ip: LOOP }))).status).toBe(200);
    expect((await autonomyGET(ask('/api/autonomy', { ip: LOOP }))).status).toBe(200);
    expect((await superagentGET(ask('/api/superagent', { ip: LOOP }))).status).toBe(200);
  });
  it('mutating routes answer past the guard for loopback', async () => {
    expect((await threadsPOST(ask('/api/threads', { ip: LOOP, method: 'POST', body: {} }))).status).toBe(200);
    expect((await threadPATCH(ask('/api/threads/x', { ip: LOOP, method: 'PATCH', body: {} }), ctx)).status).toBe(404);
    expect((await threadDELETE(ask('/api/threads/x', { ip: LOOP, method: 'DELETE' }), ctx)).status).toBe(204);
    expect((await messagesPUT(ask('/api/threads/x/messages', { ip: LOOP, method: 'PUT', body: { messages: [] } }), ctx)).status).toBe(404);
    expect((await artifactGET(ask('/api/artifacts/x', { ip: LOOP }), ctx)).status).toBe(404);
    expect((await artifactPATCH(ask('/api/artifacts/x', { ip: LOOP, method: 'PATCH', body: {} }), ctx)).status).toBe(404);
    expect((await artifactDELETE(ask('/api/artifacts/x', { ip: LOOP, method: 'DELETE' }), ctx)).status).toBe(204);
    const run = await runsPOST(ask('/api/token-runs', { ip: LOOP, method: 'POST', body: { timestamp: '2026-01-01T00:00:00Z', elapsed_ms: 1 } }));
    expect(run.status).toBe(200);
    expect((await runsDELETE(ask('/api/token-runs', { ip: LOOP, method: 'DELETE' }))).status).toBe(200);
    expect((await autonomyPOST(ask('/api/autonomy', { ip: LOOP, method: 'POST', body: { type: 'tick' } }))).status).toBe(200);
    expect((await superagentPOST(ask('/api/superagent', { ip: LOOP, method: 'POST', body: { action: 'pause' } }))).status).toBe(200);
    expect((await studioGET(ask('/api/harness/studio-session?threadId=t', { ip: LOOP }))).status).toBe(404);
    expect((await exportGET(ask('/api/harness/export', { ip: LOOP }))).status).toBe(400);
    expect((await exportHEAD(ask('/api/harness/export', { ip: LOOP, method: 'HEAD' }))).status).toBe(400);
  });
  it('selfcheck GET runs its checks for loopback (temp store)', async () => {
    const { GET } = await import('./selfcheck/route');
    const res = await GET(ask('/api/selfcheck', { ip: LOOP }));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(Array.isArray(body.checks)).toBe(true);
  });
});

describe('remote-access pairing stays loopback-only via the shared helper (XFF)', () => {
  it('GET lists sessions for loopback, refuses LAN with 403', async () => {
    const ok = await pairingGET(nextAsk('/api/remote-access', { ip: LOOP }));
    expect(ok.status).toBe(200);
    const body = await ok.json();
    expect(body.sessions).toHaveLength(1);
    expect(body.sessions[0].id).toBe(sessionHash);
    const refused = await pairingGET(nextAsk('/api/remote-access', { ip: LAN, cookie: pairedCookie }));
    expect(refused.status).toBe(403);
  });
  it('DELETE revokes for loopback and refuses LAN', async () => {
    const ok = await pairingDELETE(nextAsk(`/api/remote-access?id=${sessionHash}`, { ip: LOOP, method: 'DELETE' }));
    expect(ok.status).toBe(200);
    const refused = await pairingDELETE(nextAsk(`/api/remote-access?id=${sessionHash}`, { ip: LAN, method: 'DELETE' }));
    expect(refused.status).toBe(403);
  });
  it('POST mints only for loopback with a real interface host', async () => {
    const hosts: string[] = [];
    for (const entries of Object.values(os.networkInterfaces())) {
      for (const entry of entries ?? []) {
        if (entry.family === 'IPv4' && !entry.internal) hosts.push(entry.address);
      }
    }
    const refused = await pairingPOST(nextAsk('/api/remote-access', { ip: LAN, method: 'POST', body: { host: hosts[0] ?? '192.168.1.10' } }));
    expect(refused.status).toBe(403);
    if (hosts.length > 0) {
      const ok = await pairingPOST(nextAsk('/api/remote-access', { ip: LOOP, method: 'POST', body: { host: hosts[0] } }));
      expect(ok.status).toBe(200);
      const body = await ok.json();
      expect(body.url).toContain(`http://${hosts[0]}:`);
      expect(body.url).toContain('/pair/');
      expect(typeof body.expiresAt).toBe('number');
    }
  });
  it('fails closed on a spoofed loopback claim when the bind is widened', async () => {
    vi.stubEnv('HOSTNAME', '0.0.0.0');
    vi.stubEnv('NODE_ENV', 'production');
    const res = await pairingGET(nextAsk('/api/remote-access', { ip: LOOP }));
    expect(res.status).toBe(403);
  });
});

describe('harness-link never returns the launch token (AUDIT N4)', () => {
  async function freshLink() {
    vi.resetModules();
    return (await import('./harness-link/route')).GET;
  }
  it('falls back to the token-free default base when no source resolves', async () => {
    vi.stubEnv('HARNESS_URL', '');
    vi.stubEnv('HARNESS_WEB_LOG', path.join(tmp, 'absent.log'));
    const GET = await freshLink();
    const res = await GET(ask('/api/harness-link', { ip: LOOP }));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.url).toBe('http://127.0.0.1:3080/');
    expect(body.tokened).toBe(false);
    expect(body.links['new-session'].url).toBe('http://127.0.0.1:3080/');
  });
  it('strips the token from the HARNESS_URL override', async () => {
    vi.stubEnv('HARNESS_URL', 'http://127.0.0.1:3080/?token=unit-test-fake-token');
    const GET = await freshLink();
    const res = await GET(ask('/api/harness-link', { ip: LOOP }));
    const text = await res.text();
    expect(text).not.toContain('unit-test-fake-token');
    const body = JSON.parse(text);
    expect(body.url).toBe('http://127.0.0.1:3080/');
    expect(body.tokened).toBe(false);
  });
  it('strips the token from a scraped log line and keeps the local port', async () => {
    const log = path.join(tmp, 'dsh-web.log');
    writeFileSync(log, [
      'boot noise',
      'dsh web: http://127.0.0.1:3999/?token=unit-test-fake-log-token',
    ].join('\n'));
    vi.stubEnv('HARNESS_URL', '');
    vi.stubEnv('HARNESS_WEB_LOG', log);
    const GET = await freshLink();
    const res = await GET(ask('/api/harness-link', { ip: LOOP }));
    const text = await res.text();
    expect(text).not.toContain('unit-test-fake-log-token');
    expect(JSON.parse(text).url).toBe('http://127.0.0.1:3999/');
  });
  it('ignores a planted log line that names a foreign host', async () => {
    const log = path.join(tmp, 'planted.log');
    writeFileSync(log, 'dsh web: http://attacker.example.com:3080/?token=planted\n');
    vi.stubEnv('HARNESS_URL', '');
    vi.stubEnv('HARNESS_WEB_LOG', log);
    const GET = await freshLink();
    const res = await GET(ask('/api/harness-link', { ip: LOOP }));
    const body = await res.json();
    expect(body.url).toBe('http://127.0.0.1:3080/');
    expect(JSON.stringify(body)).not.toContain('attacker.example.com');
  });
});

describe('guard coverage stays complete', () => {
  it('every api route.ts uses the shared guard (or the loopback-only pairing helper)', () => {
    const root = path.resolve(__dirname);
    const files: string[] = [];
    const walk = (dir: string) => {
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (entry.name === 'route.ts') files.push(full);
      }
    };
    walk(root);
    expect(files.length).toBeGreaterThanOrEqual(23);
    const unguarded = files.filter((f) => {
      const text = readFileSync(f, 'utf8');
      return !text.includes('isAuthorizedApiRequest') && !text.includes('isLoopbackRequest');
    });
    expect(unguarded).toEqual([]);
  });
});
