import { execFileSync } from 'node:child_process'
import { describe, expect, it } from 'vitest'
import { quickDiagnostics } from '@deepseek-ai/dsh-tool-fs-hashline'
import { setup } from './fixture.ts'

function hasPython(): boolean {
  try {
    execFileSync('python3', ['-c', 'pass'])
    return true
  } catch {
    return false
  }
}

function options(cwd: string) {
  return { signal: new AbortController().signal, cwd, timeoutMs: 30_000 }
}

describe('quickDiagnostics', { timeout: 30_000 }, () => {
  it.skipIf(!hasPython())('returns [] for valid Python, a message for invalid', async () => {
    const { ctx, root } = await setup()
    expect(await quickDiagnostics(ctx, 'a.py', 'x = 1\n', options(root))).toEqual([])
    const errors = await quickDiagnostics(ctx, 'a.py', 'x = 1\ndef f(:\n', options(root))
    expect(errors).toHaveLength(1)
    expect(errors[0]).toMatch(/^SyntaxError line 2: /)
  })

  it('checks JSON in process', async () => {
    const { ctx, root } = await setup()
    expect(await quickDiagnostics(ctx, 'a.json', '{"a": 1}', options(root))).toEqual([])
    expect((await quickDiagnostics(ctx, 'a.json', '{"a": }', options(root)))[0]).toMatch(/^SyntaxError: /)
  })

  it('returns [] for unknown suffixes', async () => {
    const { ctx, root } = await setup()
    expect(await quickDiagnostics(ctx, 'a.rs', 'fn main( {', options(root))).toEqual([])
  })
})
