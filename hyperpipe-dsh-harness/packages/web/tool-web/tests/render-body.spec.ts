/**
 * Regression (audit M4): a successful article extraction must NOT clear the
 * source-cut truncation signal. A cut page can yield a partial article; the
 * model must still see the truncation flag.
 */
import { describe, expect, it } from 'vitest'
import { renderBody } from '../src/fetch.ts'

const article = '<html><body><article><h1>Title</h1><p>' + 'lorem ipsum dolor sit amet '.repeat(400) + '</p></article></body></html>'

describe('renderBody truncation propagation (M4)', () => {
  it('keeps sourceTruncated when extraction succeeds on a cut source', () => {
    const cut = renderBody({ kind: 'html', content: article }, 300)
    expect(cut.sourceTruncated).toBe(true)
    expect(cut.text).toContain('Title') // extraction + turndown really ran
    expect(cut.text).not.toContain('<html')
  })
  it('reports no truncation for extraction on a complete source', () => {
    const full = renderBody({ kind: 'html', content: article }, article.length)
    expect(full.sourceTruncated).toBe(false)
    expect(full.text).toContain('Title')
  })
  it('propagates the cut for plain text bodies', () => {
    expect(renderBody({ kind: 'text', content: 'abcde' }, 3).sourceTruncated).toBe(true)
    expect(renderBody({ kind: 'text', content: 'abcde' }, 5).sourceTruncated).toBe(false)
  })
})
