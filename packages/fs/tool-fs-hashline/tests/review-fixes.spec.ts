import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import type { FsTarget, FsVersion } from '@deepseek-ai/dsh-fs'
import { planHashlineEdits } from '../src/edit.ts'
import { lineHash } from '../src/hash.ts'
import { HashlineSnapshots } from '../src/snapshots.ts'
import type { SnapshotId } from '../src/snapshots.ts'
import { setup, text } from './fixture.ts'

const anchor = (lines: readonly string[], line: number) => `${line}#${lineHash(lines[line - 1] ?? '')}`

describe('final review fixes', { timeout: 30_000 }, () => {
  it('places insert_after with a range after its end line when another edit changes the line count', () => {
    const lines = Array.from({ length: 12 }, (_, index) => `L${index + 1}`)
    const plan = planHashlineEdits(`${lines.join('\n')}\n`, [
      { op: 'insert_after', pos: anchor(lines, 1), end_pos: anchor(lines, 10), lines: ['INSERTED'] },
      { pos: anchor(lines, 5), end_pos: anchor(lines, 6), lines: ['R'] },
    ])
    const out = plan.content.split('\n')
    expect(out[out.indexOf('INSERTED') - 1]).toBe('L10')
  })

  it('keeps the line ending of every untouched line in a mixed-ending file', () => {
    expect(planHashlineEdits('a\nb\r\nc\r\n', [{ pos: `1#${lineHash('a')}`, lines: ['A'] }]).content).toBe('A\nb\r\nc\r\n')
    expect(planHashlineEdits('a\r\nb\nc\r\nd\n', [{ pos: `3#${lineHash('c')}`, lines: ['C'] }]).content).toBe('a\r\nb\nC\r\nd\n')
  })

  it('gives inserted lines a sensible ending and keeps a missing final newline missing', () => {
    expect(planHashlineEdits('a\r\nb', [{ op: 'insert_after', pos: `2#${lineHash('b')}`, lines: ['c'] }]).content).toBe('a\r\nb\r\nc')
    expect(planHashlineEdits('a\r\nb\r\n', [{ op: 'delete', pos: `2#${lineHash('b')}` }]).content).toBe('a\r\n')
    expect(planHashlineEdits('a\nb', [{ op: 'delete', pos: `2#${lineHash('b')}` }]).content).toBe('a')
  })

  it('always returns at least one line, cutting an over-budget line instead of looping', async () => {
    const { root, call } = await setup({ maxOutputChars: 100 })
    const long = 'x'.repeat(500)
    await writeFile(join(root, 'min.js'), `${long}\nshort\n`)
    const result = await call('pc_read_file', { path: 'min.js' })
    const value = result.value as { lines: { line: number; anchor: string; text: string }[]; truncated: boolean }
    expect(value.lines).toHaveLength(1)
    expect(value.lines[0]?.anchor).toBe(`1#${lineHash(long)}`)
    expect(value.lines[0]?.text.length).toBeLessThan(long.length)
    expect(value.truncated).toBe(true)
    expect(text(result)).toContain('offset=2')
  })

  it('tells the model to read first when the observation policy rejects a search-to-edit', async () => {
    const { root, call } = await setup({}, { observationPolicy: true })
    await writeFile(join(root, 'a.py'), 'x = 1\n')
    const edit = { path: 'a.py', edits: [{ pos: `1#${lineHash('x = 1')}`, lines: ['x = 2'] }] }
    const rejected = await call('pc_edit_hashline', edit)
    expect(rejected.isError).toBe(true)
    expect(text(rejected)).toContain('pc_read_file')
    expect(await readFile(join(root, 'a.py'), 'utf8')).toBe('x = 1\n')
    await call('pc_read_file', { path: 'a.py' })
    expect((await call('pc_edit_hashline', edit)).isError).toBe(false)
    expect(await readFile(join(root, 'a.py'), 'utf8')).toBe('x = 2\n')
  })

  it('evicts the oldest snapshots past the character budget', async () => {
    const { ctx, root } = await setup()
    const store = new HashlineSnapshots(ctx, 10)
    const target: FsTarget = await ctx.fs.resolve(join(root, 'a.txt'))
    const version = 'v' as FsVersion
    const first = store.record(target, '123456', version)
    const second = store.record(target, '123456', version)
    const huge = store.record(target, 'x'.repeat(11), version)
    if (first === null) throw new Error('the first snapshot fits the budget and must be recorded')
    await expect(store.revert(first, new AbortController().signal)).rejects.toThrow(/Unknown snapshot/)
    expect(second).toMatch(/^snap_/)
    expect(huge).toBeNull()
    await expect(store.revert('snap_404' as SnapshotId, new AbortController().signal)).rejects.toThrow(/Unknown snapshot/)
  })

  it('passes through an edit-intent failure that is not a read-before-edit refusal', async () => {
    const { ctx, root, call } = await setup()
    await writeFile(join(root, 'a.py'), 'x = 1\n')
    ctx.on('fs/edit-intent', () => {
      throw new Error('policy store offline')
    })
    const result = await call('pc_edit_hashline', { path: 'a.py', edits: [{ pos: `1#${lineHash('x = 1')}`, lines: ['x = 2'] }] })
    expect(text(result)).toContain('policy store offline')
    expect(await readFile(join(root, 'a.py'), 'utf8')).toBe('x = 1\n')
  })
})
