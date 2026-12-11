import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const chatMocks = vi.hoisted(() => ({ hasLlmConfig: vi.fn(), stream: vi.fn(), createGraph: vi.fn(), getLlmConfig: vi.fn() }));
vi.mock('@/agent', () => ({ hasLlmConfig: chatMocks.hasLlmConfig, createSuperAnythingGraph: chatMocks.createGraph }));
vi.mock('@/lib/llm-config', () => ({ getLlmConfig: chatMocks.getLlmConfig }));
const storeMocks = vi.hoisted(() => ({ data: { threads: [] as unknown[], messages: {}, artifacts: [], workspaces: [] as unknown[] } }));
vi.mock('@/lib/workspaceStore', () => ({ withWorkspaces: (fn: (d: unknown) => unknown) => Promise.resolve(fn(storeMocks.data)) }));

import { POST } from './route';

// Loopback ask: Next fills x-forwarded-for from the socket (127.0.0.1 here),
// which the in-handler guard (AUDIT N2) accepts while the bind is loopback-only.
function chatRequest2(body: unknown) {
  return new Request('http://localhost/api/chat', { method: 'POST', headers: { 'content-type': 'application/json', 'x-forwarded-for': '127.0.0.1' }, body: typeof body === 'string' ? body : JSON.stringify(body) });
}
beforeEach(() => {
  vi.stubEnv('HOSTNAME', '127.0.0.1');
  chatMocks.hasLlmConfig.mockReset();
  chatMocks.stream.mockReset();
  chatMocks.createGraph.mockReset();
  chatMocks.createGraph.mockReturnValue({ stream: chatMocks.stream });
});
afterEach(() => {
  vi.unstubAllEnvs();
});

describe('POST /api/chat', () => {
  it('refuses an unpaired LAN/tailnet ask with 401 before touching the graph (AUDIT N2)', async () => {
    const res = await POST(new Request('http://localhost/api/chat', { method: 'POST', headers: { 'content-type': 'application/json', 'x-forwarded-for': '192.168.1.50' }, body: JSON.stringify({ messages: [] }) }));
    expect(res.status).toBe(401);
    expect(res.headers.get('cache-control')).toBe('no-store');
    expect(await res.json()).toEqual({ error: 'unauthorized' });
    expect(chatMocks.hasLlmConfig).not.toHaveBeenCalled();
    expect(chatMocks.createGraph).not.toHaveBeenCalled();
  });
  it('refuses an ask with no forwarded address and no paired cookie', async () => {
    const res = await POST(new Request('http://localhost/api/chat', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ messages: [] }) }));
    expect(res.status).toBe(401);
    expect(chatMocks.createGraph).not.toHaveBeenCalled();
  });
  it('returns 503 naming the picked provider and the key it needs when that key is missing', async () => {
    chatMocks.hasLlmConfig.mockReturnValue(false);
    chatMocks.getLlmConfig.mockReturnValue({ providerName: 'Anthropic', model: 'claude-sonnet-4-5', keyNames: ['ANTHROPIC_API_KEY'] });
    const res = await POST(chatRequest2({ messages: [] }));
    expect(res.status).toBe(503);
    const { error } = await res.json();
    expect(error).toContain('No API key for Anthropic (claude-sonnet-4-5)');
    expect(error).toContain('ANTHROPIC_API_KEY');
    expect(chatMocks.createGraph).not.toHaveBeenCalled();
  });
  it('falls back to naming OPENAI_API_KEY for an unrecognised endpoint', async () => {
    chatMocks.hasLlmConfig.mockReturnValue(false);
    chatMocks.getLlmConfig.mockReturnValue({ providerName: 'OpenAI-Compatible', model: 'x', keyNames: null });
    const res = await POST(chatRequest2({ messages: [] }));
    expect((await res.json()).error).toContain('OPENAI_API_KEY');
  });
  it('returns 400 on invalid JSON body', async () => {
    chatMocks.hasLlmConfig.mockReturnValue(true);
    const res = await POST(chatRequest2('{not json'));
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: 'invalid JSON body' });
  });
  it('streams messages on success and forwards messages + signal', async () => {
    chatMocks.hasLlmConfig.mockReturnValue(true);
    const bytes = new TextEncoder().encode('data: hello\n\n');
    chatMocks.stream.mockResolvedValue(new ReadableStream({ start(c) { c.enqueue(bytes); c.close(); } }));
    const res = await POST(chatRequest2({ messages: [{ type: 'human', content: 'hi' }] }));
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toBe('text/event-stream');
    expect(await res.text()).toContain('data: hello');
    const call = chatMocks.stream.mock.calls[0];
    expect(call[0]).toEqual({ messages: [{ type: 'human', content: 'hi' }] });
    expect(call[1].streamMode).toBe('messages');
    expect(call[1].encoding).toBe('text/event-stream');
    expect(call[1].signal).toBeDefined();
  });
  it('returns structured JSON 502 when graph.stream throws an Error', async () => {
    chatMocks.hasLlmConfig.mockReturnValue(true);
    chatMocks.stream.mockRejectedValue(new Error('gateway exploded'));
    const res = await POST(chatRequest2({ messages: [] }));
    expect(res.status).toBe(502);
    expect(res.headers.get('cache-control')).toBe('no-store');
    expect(await res.json()).toEqual({ error: 'chat stream failed: gateway exploded' });
  });
  it('stringifies non-Error stream failures', async () => {
    chatMocks.hasLlmConfig.mockReturnValue(true);
    chatMocks.stream.mockRejectedValue('plain string failure');
    const res = await POST(chatRequest2({ messages: [] }));
    expect(res.status).toBe(502);
    expect(await res.json()).toEqual({ error: 'chat stream failed: plain string failure' });
  });
  it('returns 502 when createSuperAnythingGraph itself throws synchronously', async () => {
    chatMocks.hasLlmConfig.mockReturnValue(true);
    chatMocks.createGraph.mockImplementation(() => { throw new Error('factory boom'); });
    const res = await POST(chatRequest2({ messages: [] }));
    expect(res.status).toBe(502);
    expect(await res.json()).toEqual({ error: 'chat stream failed: factory boom' });
  });
  it('runs the turn in the thread\'s workspace folder with the thread\'s own session', async () => {
    chatMocks.hasLlmConfig.mockReturnValue(true);
    chatMocks.stream.mockResolvedValue(new ReadableStream());
    storeMocks.data.workspaces = [{ id: 'w1', path: '/home/u/proj', title: 'proj', createdAt: '', updatedAt: '' }];
    storeMocks.data.threads = [{ id: 't1', title: 'x', createdAt: '', workspaceId: 'w1', sessionId: 'studio-own' }];
    await POST(chatRequest2({ threadId: 't1', messages: [{ type: 'human', content: 'hi' }] }));
    expect(chatMocks.createGraph).toHaveBeenCalledWith({ sessionId: 'studio-own', workspace: { title: 'proj', path: '/home/u/proj' } });
  });
  it('passes no workspace context when the request names no known thread', async () => {
    chatMocks.hasLlmConfig.mockReturnValue(true);
    chatMocks.stream.mockResolvedValue(new ReadableStream());
    await POST(chatRequest2({ messages: [{ type: 'human', content: 'hi' }] }));
    expect(chatMocks.createGraph).toHaveBeenCalledWith({});
    await POST(chatRequest2({ threadId: 'unknown', messages: [] }));
    expect(chatMocks.createGraph).toHaveBeenLastCalledWith({});
  });
});

