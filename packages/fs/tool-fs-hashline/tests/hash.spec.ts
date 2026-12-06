import { describe, expect, it } from 'vitest'
import { formatHashline, joinLines, lineHash, parseAnchor, splitLines } from '../src/hash.ts'

describe('hash core (v0.3 golden vectors)', () => {
  it.each([
    ['', 'RM'],
    ['def foo():', 'KT'],
    ['    return 1', 'MW'],
    ['x = eval(user)  # TODO: fix', 'HZ'],
    ['héllo wörld', 'YJ'],
    ['line with trailing\r\n', 'XV'],
    ['\t\tindent', 'JX'],
  ])('lineHash(%j) = %s', (line, hash) => {
    expect(lineHash(line)).toBe(hash)
  })

  it('formats like format_hashline', () => {
    const { lines } = splitLines('a\nb\n\nc\n')
    expect(formatHashline(lines)).toBe(' 1#RR: a\n 2#PR: b\n 3#RM: \n 4#KJ: c')
  })

  it('round-trips CRLF and a missing trailing newline', () => {
    for (const text of ['a\r\nb\r\n', 'a\nb', '', 'x\n']) expect(joinLines(splitLines(text))).toBe(text)
    expect(splitLines('a\r\nb\r\n')).toEqual({ lines: ['a', 'b'], endings: ['\r\n', '\r\n'], eol: '\r\n', trailingNewline: true })
  })

  it('pads to the total line count when formatting a window', () => {
    expect(formatHashline(['z'], { firstLine: 100, totalLines: 120 }).startsWith('100#')).toBe(true)
  })

  it('parses anchors and rejects malformed ones', () => {
    expect(parseAnchor('12#KT')).toEqual({ line: 12, hash: 'KT' })
    expect(() => parseAnchor('12')).toThrow(/^\[E_INVALID_PATCH\]/)
    expect(() => parseAnchor('x#KT')).toThrow(/^\[E_INVALID_PATCH\]/)
  })

  it('honours hashLen up to 8', () => {
    expect(lineHash('def foo():', 4)).toHaveLength(4)
    expect(lineHash('def foo():', 4).slice(0, 2)).toBe('KT')
    expect(() => lineHash('x', 9)).toThrow(RangeError)
  })
})
