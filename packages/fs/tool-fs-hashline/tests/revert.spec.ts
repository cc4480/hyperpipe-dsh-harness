import { createHash } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { brandString } from '@deepseek-ai/dsh-brand'
import { lineHash } from '../src/hash.ts'
import { HashlineSnapshots } from '../src/snapshots.ts'
import type { SnapshotId } from '../src/snapshots.ts'
import { setup, text } from './fixture.ts'

interface EditValue {
  path: string
  changed: boolean
  diagnostics: string[]
  revertId: string | null
  snapshotId: string | null
  preview: string
}

interface RevertValue {
  restored: string[]
  unchanged: string[]
  paths: string[]
}

type Call = Awaited<ReturnType<typeof setup>>['call']

const anchor = (line: number, content: string) => `${line}#${lineHash(content.split('\n')[line - 1] ?? '')}`

const hashBytes = (bytes: Uint8Array) => createHash('sha256').update(bytes).digest('hex')

async function edit(call: Call, args: object): Promise<EditValue> {
  const result = await call('pc_edit_hashline', args)
  if (result.isError) throw new Error(text(result))
  return result.value as EditValue
}

async function revert(call: Call, editIds: string[]): Promise<RevertValue> {
  const result = await call('pc_revert_hashline', { edit_ids: editIds })
  if (result.isError) throw new Error(text(result))
  return result.value as RevertValue
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('pre-edit snapshots', { timeout: 30_000 }, () => {
  it('exposes the edit revert id and restores byte-identical content', async () => {
    const { root, call } = await setup()
    const file = join(root, 'unicode.txt')
    const before = Buffer.from('alpha\r\nbéta\r\nγ\r\n', 'utf8')
    await writeFile(file, before)
    const beforeHash = hashBytes(before)
    const value = await edit(call, { path: file, edits: [{ pos: anchor(2, before.toString('utf8')), lines: ['BÉTA'] }] })
    expect(value.changed).toBe(true)
    expect(value.revertId).toMatch(/^snap_\d+$/)
    expect(value.snapshotId).toBe(value.revertId)
    const afterHash = hashBytes(await readFile(file))
    expect(afterHash).not.toBe(beforeHash)
    const reverted = await revert(call, [value.revertId as string])
    expect(reverted.restored).toEqual([value.revertId])
    expect(reverted.unchanged).toEqual([])
    expect(hashBytes(await readFile(file))).toBe(beforeHash)
    expect(await readFile(file)).toEqual(before)
  })

  it('treats a repeated revert as a no-op and keeps the bytes', async () => {
    const { ctx, root, call } = await setup()
    const file = join(root, 'a.py')
    const before = Buffer.from('x = 1\n', 'utf8')
    await writeFile(file, before)
    const value = await edit(call, { path: file, edits: [{ pos: anchor(1, before.toString('utf8')), lines: ['x = 2'] }] })
    const signal = new AbortController().signal
    expect((await ctx.hashlineSnapshots.revert(value.revertId as SnapshotId, signal)).restored).toBe(true)
    const second = await ctx.hashlineSnapshots.revert(value.revertId as SnapshotId, signal)
    expect(second.restored).toBe(false)
    expect(await readFile(file)).toEqual(before)
    // The id stays usable (and returns `unchanged`) until the store evicts it.
    expect(ctx.hashlineSnapshots.has(value.revertId as SnapshotId)).toBe(true)
    expect((await revert(call, [value.revertId as string])).unchanged).toEqual([value.revertId])
    expect(await readFile(file)).toEqual(before)
  })

  it('rolls a sequence back newest-first to the original bytes', async () => {
    const { ctx, root, call } = await setup()
    const file = join(root, 'seq.txt')
    const original = Buffer.from('one\ntwo\nthree\n', 'utf8')
    await writeFile(file, original)
    const first = await edit(call, { path: file, edits: [{ pos: anchor(1, 'one\ntwo\nthree\n'), lines: ['ONE'] }] })
    const second = await edit(call, { path: file, edits: [{ pos: anchor(2, 'ONE\ntwo\nthree\n'), lines: ['TWO'] }] })
    const third = await edit(call, {
      path: file,
      edits: [{ op: 'insert_after', pos: anchor(3, 'ONE\nTWO\nthree\n'), lines: ['four'] }],
    })
    expect(await readFile(file, 'utf8')).toBe('ONE\nTWO\nthree\nfour\n')

    // Record the bytes each restore publishes; the newest edit must be undone first.
    const writes: string[] = []
    const writeBytes = ctx.fs.writeBytes.bind(ctx.fs)
    vi.spyOn(ctx.fs, 'writeBytes').mockImplementation(async (target, data, expected, signal, policy) => {
      writes.push(Buffer.from(data).toString('utf8'))
      return writeBytes(target, data, expected, signal, policy)
    })

    const ids = [first.revertId, second.revertId, third.revertId].map(id => id as string)
    const reverted = await revert(call, ids)
    expect(reverted.restored).toEqual([third.revertId, second.revertId, first.revertId])
    expect(writes).toEqual(['ONE\nTWO\nthree\n', 'ONE\ntwo\nthree\n', 'one\ntwo\nthree\n'])
    expect(hashBytes(await readFile(file))).toBe(hashBytes(original))
    expect(await readFile(file)).toEqual(original)
  })

  it('checks every rollback id before writing anything', async () => {
    const { ctx, root, call } = await setup()
    const file = join(root, 'a.py')
    const afterEdit = Buffer.from('x = 2\n', 'utf8')
    await writeFile(file, 'x = 1\n')
    const value = await edit(call, { path: file, edits: [{ pos: anchor(1, 'x = 1\n'), lines: ['x = 2'] }] })
    const unknown = brandString<SnapshotId>('snap_404')
    await expect(ctx.hashlineSnapshots.rollbackMany([value.revertId as SnapshotId, unknown], new AbortController().signal))
      .rejects.toThrow(/^\[E_INVALID_PATCH\] Unknown snapshot 'snap_404' in rollback/)
    expect(await readFile(file)).toEqual(afterEdit)
    expect(ctx.hashlineSnapshots.has(value.revertId as SnapshotId)).toBe(true)
  })

  it('discards the capture of a failed edit instead of keeping a bogus snapshot', async () => {
    const { ctx, root, call } = await setup()
    const file = join(root, 'a.py')
    await writeFile(file, 'x = 1\n')
    vi.spyOn(ctx.fs, 'writeText').mockRejectedValueOnce(new Error('disk on fire'))
    const failed = await call('pc_edit_hashline', { path: file, edits: [{ pos: anchor(1, 'x = 1\n'), lines: ['x = 2'] }] })
    expect(failed.isError).toBe(true)
    expect(text(failed)).toContain('disk on fire')
    expect(ctx.hashlineSnapshots.size).toBe(0)
    expect(await readFile(file, 'utf8')).toBe('x = 1\n')

    const outcome = await edit(call, { path: file, edits: [{ pos: anchor(1, 'x = 1\n'), lines: ['x = 2'] }] })
    expect(outcome.revertId).not.toBeNull()
    expect(ctx.hashlineSnapshots.size).toBe(1)
  })

  it('captures a pre-edit snapshot faster than 5 ms for a normal source file', async () => {
    const { ctx, root } = await setup({ snapshotBudgetBytes: 64 * 1024 * 1024, maxSnapshots: 1_000 })
    const target = await ctx.fs.resolve(join(root, 'big.ts'))
    const content = Array.from({ length: 1_500 }, (_, index) => `const value${index} = compute(alpha, beta, gamma)`).join('\n')
    const store = new HashlineSnapshots(ctx, 64 * 1024 * 1024, 1_000)
    for (let index = 0; index < 5; index++) store.capture(target, content)
    const samples: number[] = []
    for (let index = 0; index < 50; index++) {
      const start = performance.now()
      expect(store.capture(target, content)).toMatch(/^snap_/)
      samples.push(performance.now() - start)
    }
    samples.sort((left, right) => left - right)
    const median = samples[Math.floor(samples.length / 2)] as number
    const mean = samples.reduce((sum, value) => sum + value, 0) / samples.length
    console.log(`snapshot capture: ${content.length} chars, median ${median.toFixed(3)} ms, mean ${mean.toFixed(3)} ms`)
    expect(median).toBeLessThan(5)
    expect(mean).toBeLessThan(5)
  })

  it('evicts the oldest snapshot at the count cap', async () => {
    const { ctx, root } = await setup()
    const target = await ctx.fs.resolve(join(root, 'a.txt'))
    const store = new HashlineSnapshots(ctx, 1_000_000, 2)
    const first = store.capture(target, 'a')
    const second = store.capture(target, 'b')
    const third = store.capture(target, 'c')
    expect(store.size).toBe(2)
    expect(store.has(first as SnapshotId)).toBe(false)
    expect(store.has(second as SnapshotId)).toBe(true)
    expect(store.has(third as SnapshotId)).toBe(true)
    await expect(store.revert(first as SnapshotId, new AbortController().signal)).rejects.toThrow(/Unknown snapshot/)
  })

  it('applies the configured snapshot count cap through the plugin', async () => {
    const { root, call } = await setup({ maxSnapshots: 2 })
    const file = join(root, 'a.py')
    await writeFile(file, 'x = 1\n')
    const first = await edit(call, { path: file, edits: [{ pos: anchor(1, 'x = 1\n'), lines: ['x = 2'] }] })
    await edit(call, { path: file, edits: [{ pos: anchor(1, 'x = 2\n'), lines: ['x = 3'] }] })
    await edit(call, { path: file, edits: [{ pos: anchor(1, 'x = 3\n'), lines: ['x = 4'] }] })
    const result = await call('pc_revert_hashline', { edit_ids: [first.revertId] })
    expect(result.isError).toBe(true)
    expect(text(result)).toMatch(/\[E_INVALID_PATCH\] Unknown snapshot/)
    expect(await readFile(file, 'utf8')).toBe('x = 4\n')
  })

  it('does not retain a snapshot larger than the configured byte budget', async () => {
    const { root, call } = await setup({ snapshotBudgetBytes: 8 })
    const file = join(root, 'a.py')
    await writeFile(file, 'x = 1\ny = 2\n')
    const value = await edit(call, { path: file, edits: [{ pos: anchor(1, 'x = 1\ny = 2\n'), lines: ['x = 9'] }] })
    expect(value.changed).toBe(true)
    expect(value.revertId).toBeNull()
    expect(await readFile(file, 'utf8')).toBe('x = 9\ny = 2\n')
  })

  it('rejects an unknown revert id without touching the file', async () => {
    const { root, call } = await setup()
    const file = join(root, 'a.py')
    await writeFile(file, 'x = 1\n')
    const result = await call('pc_revert_hashline', { edit_ids: ['snap_missing'] })
    expect(result.isError).toBe(true)
    expect(text(result)).toMatch(/\[E_INVALID_PATCH\] Unknown snapshot 'snap_missing' in rollback/)
    expect(await readFile(file, 'utf8')).toBe('x = 1\n')
  })

  it('refuses an empty revert list', async () => {
    const { call } = await setup()
    const result = await call('pc_revert_hashline', { edit_ids: [] })
    expect(result.isError).toBe(true)
  })
})
