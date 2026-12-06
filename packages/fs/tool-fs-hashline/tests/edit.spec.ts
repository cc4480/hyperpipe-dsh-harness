import { describe, expect, it } from 'vitest'
import { planHashlineEdits } from '../src/edit.ts'
import { lineHash } from '../src/hash.ts'

const FIXTURE = 'def a():\n    return 1\n\ndef b():\n    return 2\n'
const LINES = FIXTURE.split('\n')

function anchor(line: number, lines: readonly string[] = LINES): string {
  return `${line}#${lineHash(lines[line - 1] ?? '')}`
}

describe('planHashlineEdits', () => {
  it('replaces a single line', () => {
    expect(planHashlineEdits(FIXTURE, [{ pos: anchor(2), lines: ['    return 10'] }])).toEqual({
      content: 'def a():\n    return 10\n\ndef b():\n    return 2\n',
      changed: true,
    })
  })

  it('replaces a range', () => {
    const result = planHashlineEdits(FIXTURE, [{ pos: anchor(4), end_pos: anchor(5), lines: ['b = lambda: 2'] }])
    expect(result.content).toBe('def a():\n    return 1\n\nb = lambda: 2\n')
  })

  it('inserts after', () => {
    const result = planHashlineEdits(FIXTURE, [{ op: 'insert_after', pos: anchor(1), lines: ['    """Doc."""'] }])
    expect(result.content.split('\n')[1]).toBe('    """Doc."""')
  })

  it('deletes', () => {
    const result = planHashlineEdits(FIXTURE, [{ op: 'delete', pos: anchor(3) }])
    expect(result.content).toBe('def a():\n    return 1\ndef b():\n    return 2\n')
  })

  it('applies several edits bottom-up against original numbering', () => {
    const result = planHashlineEdits(FIXTURE, [
      { pos: anchor(1), lines: ['def a(x):'] },
      { op: 'insert_after', pos: anchor(4), lines: ['    pass'] },
    ])
    expect(result.content).toBe('def a(x):\n    return 1\n\ndef b():\n    pass\n    return 2\n')
  })

  it('rejects a stale hash with nothing applied', () => {
    expect(() => planHashlineEdits(FIXTURE, [{ pos: anchor(1), lines: ['x'] }, { pos: '2#ZZ', lines: ['y'] }]))
      .toThrow(/^\[E_STALE_ANCHOR\] Line 2 changed/)
  })

  it('rejects a stale end hash', () => {
    expect(() => planHashlineEdits(FIXTURE, [{ pos: anchor(1), end_pos: '2#ZZ', lines: [] }]))
      .toThrow(/^\[E_STALE_ANCHOR\] End line 2 changed/)
  })

  it('rejects out-of-bounds ranges', () => {
    expect(() => planHashlineEdits(FIXTURE, [{ pos: '9#KT', lines: [] }]))
      .toThrow(/^\[E_STALE_ANCHOR\] Anchor range 9#KT\.\.9#KT out of bounds \(file has 5 lines\)/)
  })

  it('rejects diff and hashline prefixes in new lines', () => {
    for (const bad of ['+++ a', '--- b', '@@ -1 +1 @@', ' 2#KT: x', '12#ZPMQ: y']) {
      expect(() => planHashlineEdits(FIXTURE, [{ pos: anchor(1), lines: [bad] }])).toThrow(/^\[E_INVALID_PATCH\]/)
    }
  })

  it('accepts comment lines that only look like anchors', () => {
    const result = planHashlineEdits(FIXTURE, [{ pos: anchor(1), lines: ['# TODO: fix', '#!/usr/bin/env python3', 'def a():'] }])
    expect(result.changed).toBe(true)
    expect(result.content.startsWith('# TODO: fix\n#!/usr/bin/env python3\n')).toBe(true)
  })

  it('rejects overlapping ranges', () => {
    expect(() => planHashlineEdits(FIXTURE, [
      { pos: anchor(2), end_pos: anchor(3), lines: [] },
      { pos: anchor(3), end_pos: anchor(4), lines: [] },
    ])).toThrow(/^\[E_INVALID_PATCH\] Overlapping/)
  })

  it('rejects an unknown op', () => {
    expect(() => planHashlineEdits(FIXTURE, [{ op: 'move' as 'delete', pos: anchor(1) }]))
      .toThrow(/^\[E_INVALID_PATCH\] Unsupported hashline op: move/)
  })

  it('keeps CRLF endings', () => {
    expect(planHashlineEdits('a\r\nb\r\n', [{ pos: `1#${lineHash('a')}`, lines: ['z'] }]).content).toBe('z\r\nb\r\n')
  })

  it('keeps a missing trailing newline', () => {
    expect(planHashlineEdits('a\nb', [{ pos: `2#${lineHash('b')}`, lines: ['c'] }]).content).toBe('a\nc')
  })

  it('reports an identical result as unchanged', () => {
    expect(planHashlineEdits(FIXTURE, [{ pos: anchor(2), lines: ['    return 1'] }])).toEqual({ content: FIXTURE, changed: false })
  })
})
