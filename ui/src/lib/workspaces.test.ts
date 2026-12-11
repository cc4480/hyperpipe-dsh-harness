import { mkdtempSync, mkdirSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { StoreData } from './store';
import {
  addWorkspace,
  assignSessionIds,
  defaultWorkspaceId,
  legacySessionIdFor,
  removeWorkspace,
  reorderWorkspace,
  resolveFolder,
  seedWorkspaces,
  threadSessionId,
  WorkspaceError,
  workspacePromptSection,
  workspaceViews,
} from './workspaces';

const store = (over: Partial<StoreData> = {}): StoreData => ({ threads: [], messages: {}, artifacts: [], ...over });
const thread = (id: string, createdAt: string, extra: object = {}) => ({ id, title: id, createdAt, ...extra });
const userMsg = (content: string) => [{ role: 'user', content }];

describe('assignSessionIds (each thread gets its own session)', () => {
  it('gives threads that share a first message separate sessions; the oldest keeps the old one', () => {
    const data = store({
      threads: [thread('b', '2026-12-02'), thread('a', '2026-12-01'), thread('c', '2026-12-03')],
      messages: { a: userMsg('Search the codemode catalog'), b: userMsg('Search the codemode catalog'), c: userMsg('Something else') },
    });
    expect(assignSessionIds(data)).toBe(true);
    const byId = Object.fromEntries(data.threads.map((t) => [t.id, t.sessionId]));
    expect(byId.a).toBe(legacySessionIdFor('Search the codemode catalog'));
    expect(byId.b).toBe(threadSessionId('b'));
    expect(byId.c).toBe(legacySessionIdFor('Something else'));
    expect(new Set(Object.values(byId)).size).toBe(3);
  });

  it('keeps ids already assigned and is a no-op the second time', () => {
    const data = store({ threads: [thread('a', '2026-12-01', { sessionId: 'studio-keep' })], messages: { a: userMsg('x') } });
    expect(assignSessionIds(data)).toBe(false);
    expect(data.threads[0].sessionId).toBe('studio-keep');
  });

  it('never reuses a session another thread already holds', () => {
    const shared = legacySessionIdFor('hi');
    const data = store({
      threads: [thread('new', '2026-12-05'), thread('old', '2026-12-09', { sessionId: shared })],
      messages: { new: userMsg('hi'), old: userMsg('hi') },
    });
    assignSessionIds(data);
    expect(data.threads.find((t) => t.id === 'new')?.sessionId).toBe(threadSessionId('new'));
  });

  it('gives a thread with no message yet a thread-derived id', () => {
    const data = store({ threads: [thread('empty', '2026-12-01')] });
    assignSessionIds(data);
    expect(data.threads[0].sessionId).toBe(threadSessionId('empty'));
  });
});

describe('workspace registry (one workspace per folder)', () => {
  it('adds a folder once and returns the existing workspace for the same folder', () => {
    const data = store({ workspaces: [] });
    const first = addWorkspace(data, '/srv/project');
    const again = addWorkspace(data, '/srv/project', 'other name');
    expect(first.created).toBe(true);
    expect(again.created).toBe(false);
    expect(again.workspace.id).toBe(first.workspace.id);
    expect(first.workspace.title).toBe('project');
    expect(data.workspaces).toHaveLength(1);
  });

  it('puts new workspaces first, which makes them the default for new threads', () => {
    const data = store({ workspaces: [] });
    addWorkspace(data, '/a');
    const b = addWorkspace(data, '/b').workspace;
    expect(data.workspaces?.map((w) => w.path)).toEqual(['/b', '/a']);
    expect(defaultWorkspaceId(data)).toBe(b.id);
  });

  it('removing a workspace leaves its threads without one, not deleted', () => {
    const data = store({ workspaces: [], threads: [thread('t', '2026-12-01')] });
    const ws = addWorkspace(data, '/a').workspace;
    data.threads[0].workspaceId = ws.id;
    expect(removeWorkspace(data, ws.id)).toBe(true);
    expect(data.threads).toHaveLength(1);
    expect(data.threads[0].workspaceId).toBeNull();
  });

  it('reorders before another workspace or to the end', () => {
    const data = store({ workspaces: [] });
    const [c, , a] = ['/c', '/b', '/a'].map((p) => addWorkspace(data, p).workspace);
    expect(data.workspaces?.map((w) => w.path)).toEqual(['/a', '/b', '/c']); // newest first
    expect(reorderWorkspace(data, c.id, a.id)).toBe(true);
    expect(data.workspaces?.map((w) => w.path)).toEqual(['/c', '/a', '/b']);
    expect(reorderWorkspace(data, c.id, null)).toBe(true);
    expect(data.workspaces?.map((w) => w.path)).toEqual(['/a', '/b', '/c']);
  });

  it('views list each workspace with its threads\' sessions', () => {
    const data = store({ workspaces: [], threads: [thread('t1', '2026-12-01', { sessionId: 's1' }), thread('t2', '2026-12-02', { sessionId: 's2' })] });
    const ws = addWorkspace(data, '/a').workspace;
    data.threads[0].workspaceId = ws.id;
    expect(workspaceViews(data)[0]).toMatchObject({ workspaceId: ws.id, path: '/a', sessionIds: ['s1'], threadCount: 1 });
  });
});

describe('resolveFolder', () => {
  const root = mkdtempSync(path.join(tmpdir(), 'ws-test-'));
  mkdirSync(path.join(root, 'proj'));
  writeFileSync(path.join(root, 'file.txt'), 'x');
  symlinkSync(path.join(root, 'proj'), path.join(root, 'link'));

  it('accepts an existing folder and resolves symlinks to the real path', async () => {
    expect(await resolveFolder(path.join(root, 'proj'))).toBe(path.join(root, 'proj'));
    expect(await resolveFolder(path.join(root, 'link'))).toBe(path.join(root, 'proj'));
  });

  it('rejects files, missing folders, relative paths and empty input with a readable reason', async () => {
    await expect(resolveFolder(path.join(root, 'file.txt'))).rejects.toThrow(/file, not a folder/);
    await expect(resolveFolder(path.join(root, 'nope'))).rejects.toThrow(/does not exist/);
    await expect(resolveFolder('relative/dir')).rejects.toThrow(/full folder path/);
    await expect(resolveFolder('  ')).rejects.toBeInstanceOf(WorkspaceError);
  });
});

describe('seedWorkspaces (first run imports the existing three)', () => {
  it('imports existing folders with their ids, skips missing and duplicate folders, and runs once', async () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'ws-seed-'));
    mkdirSync(path.join(dir, 'one'));
    const registry = path.join(dir, 'workspace.json');
    writeFileSync(registry, JSON.stringify({
      global: { workspaceIds: ['w1', 'w2', 'w3'] },
      tables: { workspaces: {
        w1: { path: path.join(dir, 'one'), title: 'One' },
        w2: { path: path.join(dir, 'gone'), title: 'Gone' },
        w3: { path: path.join(dir, 'one'), title: 'Dup' },
      } },
    }));
    const data = store();
    expect(await seedWorkspaces(data, registry)).toBe(true);
    expect(data.workspaces).toEqual([expect.objectContaining({ id: 'w1', title: 'One', path: path.join(dir, 'one') })]);
    expect(await seedWorkspaces(data, registry)).toBe(false);
  });
});

describe('workspacePromptSection', () => {
  it('names the folder as the project root for the task', () => {
    const text = workspacePromptSection({ title: 'superagent', path: '/home/u/superagent' });
    expect(text).toContain('"superagent"');
    expect(text).toContain('Treat /home/u/superagent as the project root');
  });
});
