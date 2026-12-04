import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { lineHash } from '../src/hash.ts'
import { setup, text } from './fixture.ts'

const ROW = /^\s*\d+#[ZPMQVRWSNKTXJBYH]{2}: /

describe('pc_read_file', { timeout: 30_000 }, () => {
  it('registers pc_read_file', async () => {
    const { ctx } = await setup()
    expect(ctx.tools.get('pc_read_file')).toBeDefined()
  })

  it('returns anchored lines matching lineHash', async () => {
    const { root, call } = await setup()
    await writeFile(join(root, 'a.py'), 'def foo():\n    return 1\n')
    const result = await call('pc_read_file', { path: join(root, 'a.py') })
    if (result.isError) throw new Error(text(result))
    expect(result.value).toMatchObject({ totalLines: 2, offset: 1, truncated: false })
    expect((result.value as { lines: unknown[] }).lines[0]).toEqual({ line: 1, anchor: '1#KT', text: 'def foo():' })
  })

  it('renders format_hashline text', async () => {
    const { root, call } = await setup()
    await writeFile(join(root, 'a.py'), 'def foo():\n    return 1\n')
    expect(text(await call('pc_read_file', { path: join(root, 'a.py') }))).toBe(' 1#KT: def foo():\n 2#MW:     return 1')
  })

  it('windows with offset and limit', async () => {
    const { root, call } = await setup()
    await writeFile(join(root, 'big.txt'), Array.from({ length: 120 }, (_, index) => `line ${index + 1}`).join('\n'))
    const result = await call('pc_read_file', { path: join(root, 'big.txt'), offset: 100, limit: 2 })
    if (result.isError) throw new Error(text(result))
    const value = result.value as { lines: { line: number; anchor: string }[]; totalLines: number }
    expect(value.totalLines).toBe(120)
    expect(value.lines.map(line => line.line)).toEqual([100, 101])
    expect(value.lines[0]?.anchor).toBe(`100#${lineHash('line 100')}`)
    expect(text(result).startsWith('100#')).toBe(true)
  })

  it('truncates past maxOutputChars by whole lines', async () => {
    const { root, call } = await setup({ maxOutputChars: 50 })
    await writeFile(join(root, 'big.txt'), Array.from({ length: 20 }, (_, index) => `line ${index + 1}`).join('\n'))
    const result = await call('pc_read_file', { path: join(root, 'big.txt') })
    if (result.isError) throw new Error(text(result))
    const value = result.value as { lines: unknown[]; truncated: boolean }
    expect(value.truncated).toBe(true)
    const rows = text(result).split('\n')
    expect(rows.slice(0, value.lines.length).every(row => ROW.test(row))).toBe(true)
    expect(rows.at(-1)).toMatch(/offset=\d+/)
  })

  it('reads a workdir-relative path', async () => {
    const { root, call } = await setup()
    await mkdir(join(root, 'src'))
    await writeFile(join(root, 'src', 'a.py'), 'x = 1\n')
    const result = await call('pc_read_file', { path: 'src/a.py' })
    expect(result.isError).toBe(false)
  })

  it('fails on a missing file with FS_NOT_FOUND', async () => {
    const { root, call } = await setup()
    const result = await call('pc_read_file', { path: join(root, 'missing.py') })
    expect(result.isError).toBe(true)
    expect(result.error).toMatchObject({ info: { code: 'FS_NOT_FOUND' } })
  })

  it('emits fs/observed with the read version', async () => {
    const { ctx, root, call } = await setup()
    await writeFile(join(root, 'a.py'), 'x = 1\n')
    const kinds: string[] = []
    ctx.on('fs/observed', (_target, observation) => { kinds.push(observation.kind) })
    await call('pc_read_file', { path: join(root, 'a.py') })
    expect(kinds).toEqual(['present'])
  })
})
