import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { appStorage, moveThreadToWorkspace, saveThreadMessages, threadWorkspaceId } from './appStorage';
import { workspacePickStore } from './workspacePick';

// ChatStorage types artifact as optional; this adapter always provides it.
const artifactStorage = appStorage.artifact!;

const fetchMock2 = vi.fn();

function jsonResponse2(body: unknown, init?: { status?: number; statusText?: string }) {
  const status = init?.status ?? 200;
  return new Response(JSON.stringify(body), { status, statusText: init?.statusText ?? 'OK', headers: { 'content-type': 'application/json' } });
}
function textResponse2(text: string, init?: { status?: number; statusText?: string; contentType?: string }) {
  return new Response(text, { status: init?.status ?? 200, statusText: init?.statusText ?? 'OK', headers: { 'content-type': init?.contentType ?? 'text/plain' } });
}
beforeEach(() => { fetchMock2.mockReset(); vi.stubGlobal('fetch', fetchMock2); });
afterEach(() => { vi.unstubAllGlobals(); });

describe('appStorage.thread.listThreads', () => {
  it('parses a well-formed thread list with cursor', async () => {
    fetchMock2.mockResolvedValue(jsonResponse2({ threads: [{ id: 't1', title: 'Hello', createdAt: '2026-01-01T00:00:00Z' }], nextCursor: 'c2' }));
    const result = await appStorage.thread.listThreads();
    expect(result.threads).toHaveLength(1);
    expect(result.threads[0].id).toBe('t1');
    expect(result.nextCursor).toBe('c2');
    expect(fetchMock2.mock.calls[0][0]).toBe('/api/threads');
  });
  it('accepts numeric createdAt and omits a non-string cursor', async () => {
    fetchMock2.mockResolvedValue(jsonResponse2({ threads: [{ id: 't1', title: 'x', createdAt: 42 }], nextCursor: 7 }));
    const result = await appStorage.thread.listThreads();
    expect(result.threads[0].createdAt).toBe(42);
    expect(result.nextCursor).toBeUndefined();
  });
  it('forwards the cursor query param', async () => {
    fetchMock2.mockResolvedValue(jsonResponse2({ threads: [] }));
    await appStorage.thread.listThreads('a b');
    expect(fetchMock2.mock.calls[0][0]).toBe('/api/threads?cursor=a%20b');
  });
  it('rejects a body without a threads array', async () => {
    fetchMock2.mockResolvedValue(jsonResponse2({ items: [] }));
    await expect(appStorage.thread.listThreads()).rejects.toThrow('GET /api/threads: expected { threads }');
  });
  it('rejects an invalid thread entry with its index', async () => {
    fetchMock2.mockResolvedValue(jsonResponse2({ threads: [{ id: 't1', title: 'ok', createdAt: 'now' }, { id: '', title: 'bad', createdAt: 'now' }] }));
    await expect(appStorage.thread.listThreads()).rejects.toThrow('threads[1] is not a thread');
  });
  it('rejects a thread missing title', async () => {
    fetchMock2.mockResolvedValue(jsonResponse2({ threads: [{ id: 't1', createdAt: 'now' }] }));
    await expect(appStorage.thread.listThreads()).rejects.toThrow('threads[0] is not a thread');
  });
  it('surfaces the server error detail on non-2xx', async () => {
    fetchMock2.mockResolvedValue(jsonResponse2({ error: 'store unavailable' }, { status: 503, statusText: 'Service Unavailable' }));
    await expect(appStorage.thread.listThreads()).rejects.toThrow('GET /api/threads failed: 503 Service Unavailable: store unavailable');
  });
  it('wraps network failures with the request label', async () => {
    fetchMock2.mockRejectedValue(new TypeError('fetch failed'));
    await expect(appStorage.thread.listThreads()).rejects.toThrow('GET /api/threads could not reach the Studio server: fetch failed');
  });
  it('rejects a non-JSON success body', async () => {
    fetchMock2.mockResolvedValue(textResponse2('<html>nope</html>', { contentType: 'text/html' }));
    await expect(appStorage.thread.listThreads()).rejects.toThrow('returned non-JSON (text/html)');
  });
  it('rejects an empty success body where JSON is required', async () => {
    fetchMock2.mockResolvedValue(new Response('', { status: 200 }));
    await expect(appStorage.thread.listThreads()).rejects.toThrow('returned an empty body, expected JSON');
  });
  it('rejects 204 where JSON is required', async () => {
    fetchMock2.mockResolvedValue(new Response(null, { status: 204 }));
    await expect(appStorage.thread.listThreads()).rejects.toThrow('returned no content, expected JSON');
  });
});

describe('appStorage.thread create/update/get/delete', () => {
  it('createThread truncates the derived title at 60 chars', async () => {
    fetchMock2.mockResolvedValue(jsonResponse2({ id: 't9', title: 'x', createdAt: 'now' }));
    const thread = await appStorage.thread.createThread({ content: 'a'.repeat(70) } as never);
    expect(thread.id).toBe('t9');
    expect(JSON.parse(String(fetchMock2.mock.calls[0][1].body)).title).toBe('a'.repeat(57) + '...');
    expect(fetchMock2.mock.calls[0][1].method).toBe('POST');
  });
  it('createThread joins text parts and falls back to New chat', async () => {
    fetchMock2.mockResolvedValue(jsonResponse2({ id: 't1', title: 'x', createdAt: 'now' }));
    await appStorage.thread.createThread({ content: [{ type: 'text', text: 'hello' }, { type: 'image', source: 'ignored' }, { type: 'text', text: 'world' }] } as never);
    expect(JSON.parse(String(fetchMock2.mock.calls[0][1].body)).title).toBe('hello world');
    fetchMock2.mockResolvedValue(jsonResponse2({ id: 't2', title: 'x', createdAt: 'now' }));
    await appStorage.thread.createThread({ content: '   ' } as never);
    expect(JSON.parse(String(fetchMock2.mock.calls[1][1].body)).title).toBe('New chat');
  });
  it('createThread rejects a malformed thread body', async () => {
    fetchMock2.mockResolvedValue(jsonResponse2({ id: 5 }));
    await expect(appStorage.thread.createThread({ content: 'hi' } as never)).rejects.toThrow('expected a thread with id, title and createdAt');
  });
  it('getMessages parses known roles and encodes the thread id', async () => {
    fetchMock2.mockResolvedValue(jsonResponse2({ messages: [{ id: 'm1', role: 'user', content: 'hi', extra: 1 }, { id: 'm2', role: 'reasoning' }] }));
    const messages = await appStorage.thread.getMessages('t 1');
    expect(messages).toHaveLength(2);
    expect(fetchMock2.mock.calls[0][0]).toBe('/api/threads/t%201/messages');
  });
  it('getMessages rejects unknown role, non-array and non-object bodies', async () => {
    fetchMock2.mockResolvedValue(jsonResponse2({ messages: [{ id: 'm1', role: 'bogus' }] }));
    await expect(appStorage.thread.getMessages('t1')).rejects.toThrow('messages[0] is not a chat message');
    fetchMock2.mockResolvedValue(jsonResponse2({ messages: 'nope' }));
    await expect(appStorage.thread.getMessages('t1')).rejects.toThrow('expected an array of messages');
    fetchMock2.mockResolvedValue(jsonResponse2([]));
    await expect(appStorage.thread.getMessages('t1')).rejects.toThrow('expected { messages }');
  });
  it('updateThread patches only the title', async () => {
    fetchMock2.mockResolvedValue(jsonResponse2({ id: 't1', title: 'New', createdAt: 'now' }));
    const thread = await appStorage.thread.updateThread({ id: 't1', title: 'New' } as never);
    expect(thread.title).toBe('New');
    expect(fetchMock2.mock.calls[0][1].method).toBe('PATCH');
    expect(JSON.parse(String(fetchMock2.mock.calls[0][1].body))).toEqual({ title: 'New' });
  });
  it('deleteThread accepts 204 and ok:true, rejects ok:false and non-JSON', async () => {
    fetchMock2.mockResolvedValue(new Response(null, { status: 204 }));
    await expect(appStorage.thread.deleteThread('t1')).resolves.toBeUndefined();
    fetchMock2.mockResolvedValue(jsonResponse2({ ok: true }));
    await expect(appStorage.thread.deleteThread('t1')).resolves.toBeUndefined();
    fetchMock2.mockResolvedValue(jsonResponse2({ ok: false, error: 'nope' }));
    await expect(appStorage.thread.deleteThread('t1')).rejects.toThrow('failed: nope');
    fetchMock2.mockResolvedValue(textResponse2('boom'));
    await expect(appStorage.thread.deleteThread('t1')).rejects.toThrow('returned non-JSON: boom');
  });
});

describe('appStorage.artifact', () => {
  it('list parses summaries and builds the query', async () => {
    fetchMock2.mockResolvedValue(jsonResponse2({ artifacts: [{ id: 'a1', title: 'T', type: 'chart', threadId: 't1' }], nextCursor: 'n1' }));
    const result = await artifactStorage.list({ name: 'dash', type: ['chart', 'table'], order: 'asc' } as never);
    expect(result.artifacts[0].id).toBe('a1');
    expect(result.nextCursor).toBe('n1');
    const url = String(fetchMock2.mock.calls[0][0]);
    expect(url).toContain('name=dash');
    expect(url).toContain('type=chart');
    expect(url).toContain('type=table');
    expect(url).toContain('order=asc');
  });
  it('list rejects missing artifacts and invalid summaries', async () => {
    fetchMock2.mockResolvedValue(jsonResponse2({ artifacts: 'x' }));
    await expect(artifactStorage.list()).rejects.toThrow('expected { artifacts }');
    fetchMock2.mockResolvedValue(jsonResponse2({ artifacts: [{ id: 'a1', title: 'T' }] }));
    await expect(artifactStorage.list()).rejects.toThrow('artifacts[0] is not an artifact summary');
  });
  it('get passes content through and rejects missing content', async () => {
    const content = { nested: [1, 2, 3] };
    fetchMock2.mockResolvedValue(jsonResponse2({ id: 'a1', title: 'T', type: 'chart', threadId: 't1', content }));
    expect((await artifactStorage.get('a1')).content).toEqual(content);
    fetchMock2.mockResolvedValue(jsonResponse2({ id: 'a1', title: 'T', type: 'chart', threadId: 't1' }));
    await expect(artifactStorage.get('a1')).rejects.toThrow('expected an artifact with content');
  });
  it('update sends only defined fields', async () => {
    fetchMock2.mockResolvedValue(jsonResponse2({ id: 'a1', title: 'T2', type: 'chart', threadId: 't1' }));
    await artifactStorage.update({ id: 'a1', title: 'T2' });
    expect(JSON.parse(String(fetchMock2.mock.calls[0][1].body))).toEqual({ title: 'T2' });
    fetchMock2.mockResolvedValue(jsonResponse2({ id: 'a1', title: 'T', type: 'chart', threadId: 't1' }));
    await artifactStorage.update({ id: 'a1', content: { v: 1 } });
    expect(JSON.parse(String(fetchMock2.mock.calls[1][1].body))).toEqual({ content: { v: 1 } });
  });
  it('delete accepts 204 and rejects ok:false', async () => {
    fetchMock2.mockResolvedValue(new Response(null, { status: 204 }));
    await expect(artifactStorage.delete!('a1')).resolves.toBeUndefined();
    fetchMock2.mockResolvedValue(jsonResponse2({ ok: false }));
    await expect(artifactStorage.delete!('a1')).rejects.toThrow('failed');
  });
});

describe('saveThreadMessages', () => {
  it('succeeds only on ok:true and sends PUT body', async () => {
    fetchMock2.mockResolvedValue(jsonResponse2({ ok: true }));
    await expect(saveThreadMessages('t1', [{ id: 'm1' }])).resolves.toBeUndefined();
    expect(fetchMock2.mock.calls[0][1].method).toBe('PUT');
    expect(JSON.parse(String(fetchMock2.mock.calls[0][1].body))).toEqual({ messages: [{ id: 'm1' }] });
  });
  it('throws when not acknowledged or ok is not boolean', async () => {
    fetchMock2.mockResolvedValue(jsonResponse2({ ok: false }));
    await expect(saveThreadMessages('t1', [])).rejects.toThrow('was not acknowledged by the server');
    fetchMock2.mockResolvedValue(jsonResponse2({}));
    await expect(saveThreadMessages('t1', [])).rejects.toThrow('expected { ok: boolean }');
  });
});

describe('workspaces on threads', () => {
  afterEach(() => workspacePickStore.set({ pickedId: null }));
  it('createThread sends the workspace picked at the seat, and nothing when none is picked', async () => {
    fetchMock2.mockImplementation(() => Promise.resolve(jsonResponse2({ id: 't1', title: 'x', createdAt: 'now', workspaceId: 'w1' })));
    workspacePickStore.set({ pickedId: 'w1' });
    const thread = await appStorage.thread.createThread({ content: 'hello' } as never);
    expect(JSON.parse(String(fetchMock2.mock.calls[0][1].body))).toEqual({ title: 'hello', workspaceId: 'w1' });
    expect(threadWorkspaceId(thread)).toBe('w1');
    workspacePickStore.set({ pickedId: null });
    await appStorage.thread.createThread({ content: 'hello' } as never);
    expect(JSON.parse(String(fetchMock2.mock.calls[1][1].body))).toEqual({ title: 'hello' });
  });
  it('moveThreadToWorkspace patches only the workspace', async () => {
    fetchMock2.mockResolvedValue(jsonResponse2({ id: 't1', title: 'x', createdAt: 'now', workspaceId: 'w2' }));
    const moved = await moveThreadToWorkspace('t1', 'w2');
    expect(fetchMock2.mock.calls[0][0]).toBe('/api/threads/t1');
    expect(fetchMock2.mock.calls[0][1].method).toBe('PATCH');
    expect(JSON.parse(String(fetchMock2.mock.calls[0][1].body))).toEqual({ workspaceId: 'w2' });
    expect(moved.workspaceId).toBe('w2');
  });
  it('threadWorkspaceId is null for threads from before workspaces', () => {
    expect(threadWorkspaceId({ id: 'old', title: 'x', createdAt: 'now' })).toBeNull();
  });
});

