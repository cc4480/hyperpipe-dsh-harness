import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { GREP_MAX_LINE_BYTES, GREP_MAX_MATCHES } from '@deepseek-ai/dsh-tool-fs-search'
import { lineHash } from '@deepseek-ai/dsh-tool-fs-hashline'
import { setup, text } from './fixture.ts'

interface Match { path: string; line: number; anchor: string | null; text: string }
interface SearchValue { matches: Match[]; truncated: boolean }
interface ReadValue { lines: { line: number; anchor: string }[] }

async function search(call: Awaited<ReturnType<typeof setup>>['call'], args: object): Promise<SearchValue> {
  const result = await call('pc_search_files', args)
  if (result.isError) throw new Error(text(result))
  return result.value as SearchValue
}

async function read(call: Awaited<ReturnType<typeof setup>>['call'], path: string): Promise<ReadValue> {
  const result = await call('pc_read_file', { path })
  if (result.isError) throw new Error(text(result))
  return result.value as ReadValue
}

describe('pc_search_files', { timeout: 30_000 }, () => {
  it('returns anchors equal to pc_read_file anchors', async () => {
    const { root, call } = await setup()
    await writeFile(join(root, 'a.py'), 'x = eval(a)\ny = 2\nz = eval(b)\n')
    const found = await search(call, { pattern: 'eval' })
    const lines = (await read(call, join(root, 'a.py'))).lines
    expect(found.matches.map(match => match.line)).toEqual([1, 3])
    for (const match of found.matches) expect(match.anchor).toBe(lines[match.line - 1]?.anchor)
  })

  it('hashes long lines in full before previewing', async () => {
    const { root, call } = await setup()
    const long = `needle ${'x'.repeat(5000)}`
    await writeFile(join(root, 'long.txt'), `${long}\n`)
    const [match] = (await search(call, { pattern: 'needle' })).matches
    expect(match?.anchor).toBe(`1#${lineHash(long)}`)
    expect(match?.text.length).toBeLessThan(GREP_MAX_LINE_BYTES + 32)
  })

  it('hashes CRLF lines like the reader', async () => {
    const { root, call } = await setup()
    await writeFile(join(root, 'crlf.txt'), 'alpha\r\nneedle here\r\n')
    const [match] = (await search(call, { pattern: 'needle' })).matches
    const lines = (await read(call, join(root, 'crlf.txt'))).lines
    expect(match?.anchor).toBe(lines[1]?.anchor)
  })

  it('gives non-UTF-8 lines a null anchor', async () => {
    const { root, call } = await setup()
    await writeFile(join(root, 'bin.txt'), Buffer.from([0x62, 0x61, 0x64, 0x20, 0xff, 0x0a]))
    const [match] = (await search(call, { pattern: 'bad' })).matches
    expect(match?.anchor).toBeNull()
  })

  it('returns workdir-relative paths', async () => {
    const { root, call } = await setup()
    await mkdir(join(root, 'src'))
    await writeFile(join(root, 'src', 'a.py'), 'needle\n')
    expect((await search(call, { pattern: 'needle' })).matches[0]?.path).toBe(join('src', 'a.py'))
  })

  it('caps at GREP_MAX_MATCHES with truncated true', async () => {
    const { root, call } = await setup()
    await writeFile(join(root, 'many.txt'), Array.from({ length: GREP_MAX_MATCHES + 10 }, () => 'needle').join('\n'))
    const found = await search(call, { pattern: 'needle' })
    expect(found.matches).toHaveLength(GREP_MAX_MATCHES)
    expect(found.truncated).toBe(true)
  })

  it('returns an empty list when nothing matches', async () => {
    const { root, call } = await setup()
    await writeFile(join(root, 'a.py'), 'x = 1\n')
    expect(await search(call, { pattern: 'absent' })).toEqual({ matches: [], truncated: false })
  })
})
