/**
 * Article extraction for the model-facing `web_fetch` tool: Mozilla
 * Readability over a jsdom DOM runs before turndown conversion, so
 * provider chrome (head CSS/JS, nav, footer) does not consume the output
 * budget. Extraction is best-effort: when it yields too little, the caller
 * falls back to converting the whole page.
 * @module @deepseek-ai/dsh-tool-web/extract
 */

import { JSDOM } from 'jsdom'
import { Readability } from '@mozilla/readability'

/**
 * Minimum extracted text length (characters) for extraction to stand.
 * Below this, the extracted fragment is treated as a failed guess and the
 * caller converts the whole page instead.
 */
const MIN_EXTRACTED_CHARS = 200

/**
 * Extract the main article HTML fragment from a full page,
 * or `undefined` when extraction fails or yields too little text.
 *
 * @param html - the decoded page HTML.
 * @returns The extracted article HTML, or `undefined` to fall back.
 */
export function extractArticleHtml(html: string): string | undefined {
  try {
    const dom = new JSDOM(html)
    const article = new Readability(dom.window.document).parse()
    if (article === null) return undefined
    const content = article.content
    if (typeof content !== 'string' || content.length < MIN_EXTRACTED_CHARS) return undefined
    return content
  } catch {
    return undefined
  }
}
