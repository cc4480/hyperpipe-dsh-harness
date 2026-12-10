import { beforeEach, describe, expect, it, vi } from 'vitest';

const chatMocks = vi.hoisted(() => ({ hasLlmConfig: vi.fn(), stream: vi.fn(), createGraph: vi.fn() }));
vi.mock('@/agent', () => ({ hasLlmConfig: chatMocks.hasLlmConfig, createSuperAnythingGraph: chatMocks.createGraph }));

import { POST } from './route';

function chatRequest2(body: unknown) {
  return new Request('http://localhost/api/chat', { method: 'POST', headers: { 'content-type': 'application/json' }, body: typeof body === 'string' ? body : JSON.stringify(body) });
}
beforeEach(() => {
  chatMocks.hasLlmConfig.mockReset();
  chatMocks.stream.mockReset();
  chatMocks.createGraph.mockReset();
  chatMocks.createGraph.mockReturnValue({ stream: chatMocks.stream });
});

describe('POST /api/chat', () => {
  it('returns 503 with the existing shape when no LLM config is set', async () => {
    chatMocks.hasLlmConfig.mockReturnValue(false);
    const res = await POST(chatRequest2({ messages: [] }));
    expect(res.status).toBe(503);
    expect((await res.json()).error).toContain('OPENAI_API_KEY is not set');
    expect(chatMocks.createGraph).not.toHaveBeenCalled();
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
});
