import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Context } from '@deepseek-ai/cordis'
import { brandString } from '@deepseek-ai/dsh-brand'
import { FsError } from '@deepseek-ai/dsh-fs'
import LocalFileSystem from '@deepseek-ai/dsh-fs-local'
import { provideWorkingDirectoryFixture } from '@deepseek-ai/dsh-agent-loop-testkit'
import SessionProjectionRegistry from '@deepseek-ai/dsh-session-projection'
import type { SubprocessSpawnSpec } from '@deepseek-ai/dsh-subprocess'
import LocalSubprocessRuntime from '@deepseek-ai/dsh-subprocess-local'
import SystemPrompt from '@deepseek-ai/dsh-system-prompt'
import * as NativeToolRegistry from '@deepseek-ai/dsh-tool-registry-native'
import ToolRuntime from '@deepseek-ai/dsh-tools'
import * as ToolFsHashline from '@deepseek-ai/dsh-tool-fs-hashline'
import { quickDiagnostics } from '../src/diagnostics.ts'
import { lineHash } from '../src/hash.ts'
import type { SnapshotId } from '@deepseek-ai/dsh-tool-fs-hashline'
import { setup, text } from './fixture.ts'

afterEach(() => {
  vi.restoreAllMocks()
})

/** Run the checker's spawn with a substituted shell script, optionally leaving stdout uncollected. */
function substituteChecker(ctx: Context, script: string, collectStdout = true): void {
  const spawn = ctx.subprocess.spawn.bind(ctx.subprocess)
  vi.spyOn(ctx.subprocess, 'spawn').mockImplementationOnce((spec: SubprocessSpawnSpec) => spawn({
    ...spec,
    argv: ['sh', '-c', script],
    stdio: collectStdout ? spec.stdio : { ...spec.stdio, stdout: 'pipe' },
  }))
}

describe('config and composition', { timeout: 30_000 }, () => {
  it('rejects invalid plugin config', () => {
    expect(() => { ToolFsHashline.apply(new Context(), { hashLen: 9 }) }).toThrow('hashLen must be an integer from 1 to 8')
    expect(() => { ToolFsHashline.apply(new Context(), { maxOutputChars: 0 }) }).toThrow('maxOutputChars must be a positive safe integer')
  })

  it('refuses a confining filesystem without a sandbox policy', async () => {
    const { root } = await setup()
    const ctx = new Context()
    provideWorkingDirectoryFixture(ctx, root)
    await ctx.plugin(SessionProjectionRegistry)
    await ctx.plugin(SystemPrompt)
    await ctx.plugin(ToolRuntime)
    await ctx.plugin(NativeToolRegistry)
    await ctx.plugin(LocalSubprocessRuntime)
    await ctx.plugin(LocalFileSystem, { cwd: root })
    Object.defineProperty(ctx.fs, 'sandboxMode', { value: 'read-only' })
    await expect(ctx.plugin(ToolFsHashline)).rejects.toThrow('the mounted filesystem confines but ctx.sandboxPolicy is missing')
    await ctx.fiber.dispose()
  })

  it('presents each tool call as a generic card', async () => {
    const { ctx } = await setup()
    expect(ctx.tools.get('pc_read_file')?.presentCall?.({ path: '/a.py' })).toMatchObject({ card: 'generic', kind: 'read' })
    expect(ctx.tools.get('pc_search_files')?.presentCall?.({ pattern: 'x' })).toMatchObject({ card: 'generic', kind: 'search' })
    expect(ctx.tools.get('pc_edit_hashline')?.presentCall?.({ path: '/a.py', edits: [] })).toMatchObject({ card: 'generic', kind: 'edit' })
  })
})

describe('pc_read_file argument and path edges', { timeout: 30_000 }, () => {
  it('rejects a directory', async () => {
    const { root, call } = await setup()
    await mkdir(join(root, 'dir'))
    expect((await call('pc_read_file', { path: join(root, 'dir') })).error).toMatchObject({ info: { code: 'FS_NOT_REGULAR_FILE' } })
  })

  it('rejects a blank path, offset below 1, limit below 1 and offset past the end', async () => {
    const { root, call } = await setup()
    await writeFile(join(root, 'a.txt'), 'one\ntwo\n')
    for (const args of [{ path: ' ' }, { path: 'a.txt', offset: 0 }, { path: 'a.txt', limit: 0 }, { path: 'a.txt', offset: 3 }]) {
      expect((await call('pc_read_file', args)).isError).toBe(true)
    }
  })

  it('reads an empty file', async () => {
    const { root, call } = await setup()
    await writeFile(join(root, 'empty.txt'), '')
    const result = await call('pc_read_file', { path: 'empty.txt' })
    expect(result.value).toMatchObject({ totalLines: 0, lines: [] })
  })

  it('resolves relative paths from the process directory without an agent', async () => {
    const { call } = await setup()
    const result = await call('pc_read_file', { path: 'package.json' }, { withoutAgent: true })
    expect(result.isError).toBe(false)
  })
})

describe('pc_edit_hashline write edges', { timeout: 30_000 }, () => {
  it('rejects an empty edit list', async () => {
    const { root, call } = await setup()
    await writeFile(join(root, 'a.py'), 'x = 1\n')
    expect((await call('pc_edit_hashline', { path: 'a.py', edits: [] })).isError).toBe(true)
  })

  it('passes through non-filesystem and other filesystem write failures', async () => {
    const { ctx, root, call } = await setup()
    await writeFile(join(root, 'a.py'), 'x = 1\n')
    const args = { path: 'a.py', edits: [{ pos: `1#${lineHash('x = 1')}`, lines: ['x = 2'] }] }
    vi.spyOn(ctx.fs, 'writeText').mockRejectedValueOnce(new Error('disk on fire'))
    expect(text(await call('pc_edit_hashline', args))).toContain('disk on fire')
    vi.spyOn(ctx.fs, 'writeText').mockRejectedValueOnce(new FsError('io failed', 'FS_IO_ERROR'))
    expect((await call('pc_edit_hashline', args)).error).toMatchObject({ info: { code: 'FS_IO_ERROR' } })
  })

  it('applies the sandbox policy to an edit without an agent', async () => {
    const { root, call } = await setup({}, { sandboxMode: 'read-only' })
    const file = join(root, 'a.txt')
    await writeFile(file, 'x\n')
    const result = await call('pc_edit_hashline', { path: file, edits: [{ pos: `1#${lineHash('x')}`, lines: ['y'] }] }, { withoutAgent: true })
    expect(result.error).toMatchObject({ info: { code: 'FS_SANDBOX_DENIED' } })
    expect(await readFile(file, 'utf8')).toBe('x\n')
  })

  it('edits without an agent, using the process directory', async () => {
    const { root, call } = await setup()
    const file = join(root, 'a.txt')
    await writeFile(file, 'x\n')
    const result = await call('pc_edit_hashline', { path: file, edits: [{ pos: `1#${lineHash('x')}`, lines: ['y'] }] }, { withoutAgent: true })
    expect(result.isError).toBe(false)
    expect(await readFile(file, 'utf8')).toBe('y\n')
  })
})

describe('snapshot edges', { timeout: 30_000 }, () => {
  it('rejects an unknown snapshot id', async () => {
    const { ctx } = await setup()
    await expect(ctx.hashlineSnapshots.revert(brandString<SnapshotId>('snap_missing'), new AbortController().signal))
      .rejects.toThrow(/^\[E_INVALID_PATCH\] Unknown snapshot/)
  })

  it('rethrows a revert failure that is not a version conflict', async () => {
    const { ctx, root, call } = await setup()
    await writeFile(join(root, 'a.txt'), 'x\n')
    const result = await call('pc_edit_hashline', { path: 'a.txt', edits: [{ pos: `1#${lineHash('x')}`, lines: ['y'] }] })
    const id = (result.value as { snapshotId: SnapshotId }).snapshotId
    vi.spyOn(ctx.fs, 'writeBytes').mockRejectedValueOnce(new Error('disk on fire'))
    await expect(ctx.hashlineSnapshots.revert(id, new AbortController().signal)).rejects.toThrow('disk on fire')
  })
})

describe('quickDiagnostics process edges', { timeout: 30_000 }, () => {
  const options = (cwd: string) => ({ signal: new AbortController().signal, cwd, timeoutMs: 30_000 })

  it('reports nothing when the checker cannot start', async () => {
    const { ctx, root } = await setup()
    vi.spyOn(ctx.subprocess, 'spawn').mockImplementationOnce(() => { throw new Error('python3 not found') })
    expect(await quickDiagnostics(ctx, 'a.py', 'def f(:', options(root))).toEqual([])
  })

  it('reports nothing when the checker exits non-zero or yields no output stream', async () => {
    const { ctx, root } = await setup()
    substituteChecker(ctx, 'printf "1\\tbad"; exit 1')
    expect(await quickDiagnostics(ctx, 'a.py', 'x', options(root))).toEqual([])
    substituteChecker(ctx, 'printf "1\\tbad"', false)
    expect(await quickDiagnostics(ctx, 'a.py', 'x', options(root))).toEqual([])
  })

  it('keeps a line number without a message', async () => {
    const { ctx, root } = await setup()
    substituteChecker(ctx, 'printf 3')
    expect(await quickDiagnostics(ctx, 'a.py', 'x', options(root))).toEqual(['SyntaxError line 3: '])
  })
})
