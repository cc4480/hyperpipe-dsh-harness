import { execFileSync } from 'node:child_process'
import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { FsVersion } from '@deepseek-ai/dsh-fs'
import { lineHash } from '@deepseek-ai/dsh-tool-fs-hashline'
import type { SnapshotId } from '@deepseek-ai/dsh-tool-fs-hashline'
import { setup, text } from './fixture.ts'

type EditValue = { path: string; changed: boolean; diagnostics: string[]; snapshotId: string | null; preview: string }

function hasPython(): boolean {
  try {
    execFileSync('python3', ['-c', 'pass'])
    return true
  } catch {
    return false
  }
}

const anchor = (line: number, content: string) => `${line}#${lineHash(content.split('\n')[line - 1] ?? '')}`

async function edit(call: Awaited<ReturnType<typeof setup>>['call'], args: object): Promise<EditValue> {
  const result = await call('pc_edit_hashline', args)
  if (result.isError) throw new Error(text(result))
  return result.value as EditValue
}

describe('pc_edit_hashline', { timeout: 30_000 }, () => {
  it('edits by anchor and returns diagnostics and a preview', async () => {
    const { root, call } = await setup()
    const file = join(root, 'a.py')
    await writeFile(file, 'x = 1\ny = 2\n')
    const value = await edit(call, { path: file, edits: [{ pos: anchor(2, 'x = 1\ny = 2\n'), lines: ['y = 3'] }] })
    expect(value).toMatchObject({ changed: true, diagnostics: [] })
    expect(value.preview.startsWith(' 1#')).toBe(true)
    expect(await readFile(file, 'utf8')).toBe('x = 1\ny = 3\n')
  })

  it.skipIf(!hasPython())('catches a Python SyntaxError in the same call', async () => {
    const { root, call } = await setup({ diagnosticsTimeoutMs: 30_000 })
    const file = join(root, 'a.py')
    await writeFile(file, 'def f():\n    pass\n')
    const value = await edit(call, { path: file, edits: [{ pos: anchor(1, 'def f():\n    pass\n'), lines: ['def f(:'] }] })
    expect(value.diagnostics[0]).toMatch(/^SyntaxError line 1:/)
  })

  it('reports stale anchors without writing', async () => {
    const { root, call } = await setup()
    const file = join(root, 'a.py')
    await writeFile(file, 'x = 1\n')
    const result = await call('pc_edit_hashline', { path: file, edits: [{ pos: '1#ZZ', lines: ['x = 2'] }] })
    expect(result.isError).toBe(true)
    expect(text(result)).toMatch(/\[E_STALE_ANCHOR\]/)
    expect(await readFile(file, 'utf8')).toBe('x = 1\n')
  })

  it('fails with [E_FILE_CHANGED] when the file moves between read and write', async () => {
    const { ctx, root, call } = await setup()
    const file = join(root, 'a.py')
    await writeFile(file, 'x = 1\n')
    ctx.on('fs/edit-intent', async () => ({ version: FsVersion('observed-before-a-later-change') }))
    const result = await call('pc_edit_hashline', { path: file, edits: [{ pos: anchor(1, 'x = 1\n'), lines: ['x = 2'] }] })
    expect(text(result)).toMatch(/\[E_FILE_CHANGED\]/)
    expect(result.error).toMatchObject({ info: { code: 'HASHLINE_FILE_CHANGED' } })
    expect(await readFile(file, 'utf8')).toBe('x = 1\n')
  })

  it('blocks the third identical no-op edit on a file', async () => {
    const { root, call } = await setup()
    const file = join(root, 'a.py')
    await writeFile(file, 'x = 1\n')
    const args = { path: file, edits: [{ pos: anchor(1, 'x = 1\n'), lines: ['x = 1'] }] }
    expect((await edit(call, args)).changed).toBe(false)
    expect((await edit(call, args)).changed).toBe(false)
    const third = await call('pc_edit_hashline', args)
    expect(text(third)).toMatch(/\[E_NOOP_LOOP\]/)
    expect(third.error).toMatchObject({ info: { code: 'HASHLINE_NOOP_LOOP' } })
  })

  it('resets the no-op count after a real edit', async () => {
    const { root, call } = await setup()
    const file = join(root, 'a.py')
    await writeFile(file, 'x = 1\n')
    const noop = { path: file, edits: [{ pos: anchor(1, 'x = 1\n'), lines: ['x = 1'] }] }
    await edit(call, noop)
    await edit(call, noop)
    await edit(call, { path: file, edits: [{ pos: anchor(1, 'x = 1\n'), lines: ['x = 2'] }] })
    const noop2 = { path: file, edits: [{ pos: anchor(1, 'x = 2\n'), lines: ['x = 2'] }] }
    expect((await edit(call, noop2)).changed).toBe(false)
    expect((await edit(call, noop2)).changed).toBe(false)
  })

  it('accepts the relative path a search returned', async () => {
    const { root, call } = await setup()
    await writeFile(join(root, 'a.py'), 'x = eval(a)\n')
    const found = await call('pc_search_files', { pattern: 'eval' })
    if (found.isError) throw new Error(text(found))
    const match = (found.value as { matches: { path: string; anchor: string }[] }).matches[0]
    const value = await edit(call, { path: match?.path, edits: [{ pos: match?.anchor, lines: ['x = int(a)'] }] })
    expect(value.changed).toBe(true)
    expect(await readFile(join(root, 'a.py'), 'utf8')).toBe('x = int(a)\n')
  })

  it('reverts to the exact pre-edit text', async () => {
    const { ctx, root, call } = await setup()
    const file = join(root, 'crlf.txt')
    await writeFile(file, 'a\r\nb\r\n')
    const value = await edit(call, { path: file, edits: [{ pos: `1#${lineHash('a')}`, lines: ['z'] }] })
    expect(await readFile(file, 'utf8')).toBe('z\r\nb\r\n')
    await ctx.hashlineSnapshots.revert(value.snapshotId as SnapshotId, new AbortController().signal)
    expect(await readFile(file, 'utf8')).toBe('a\r\nb\r\n')
  })

  it('refuses to revert over a later change', async () => {
    const { ctx, root, call } = await setup()
    const file = join(root, 'a.py')
    await writeFile(file, 'x = 1\n')
    const value = await edit(call, { path: file, edits: [{ pos: anchor(1, 'x = 1\n'), lines: ['x = 2'] }] })
    await writeFile(file, 'x = 99\n')
    await expect(ctx.hashlineSnapshots.revert(value.snapshotId as SnapshotId, new AbortController().signal))
      .rejects.toThrow(/^\[E_FILE_CHANGED\]/)
    expect(await readFile(file, 'utf8')).toBe('x = 99\n')
  })

  it('respects a read-only sandbox', async () => {
    const { root, call } = await setup({}, { sandboxMode: 'read-only' })
    const file = join(root, 'a.py')
    await writeFile(file, 'x = 1\n')
    const result = await call('pc_edit_hashline', { path: file, edits: [{ pos: anchor(1, 'x = 1\n'), lines: ['x = 2'] }] })
    expect(result.error).toMatchObject({ info: { code: 'FS_SANDBOX_DENIED' } })
    expect(await readFile(file, 'utf8')).toBe('x = 1\n')
  })
})
