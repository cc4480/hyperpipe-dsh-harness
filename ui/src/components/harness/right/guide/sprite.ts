// Host seam: the product icons in primitives/icons render as
// `<use href="#dsw-icon-<glyph>-<weight>">` against a document icon sprite
// that ui-theme maintains in the harness app. The Anything app has no
// ui-theme, so the host builds the sprite from the vendored ICON_SYMBOLS
// table (each value is a complete <svg> document string): viewBox and the
// root presentation attributes are carried onto a <symbol> of the same id.

import { ICON_SYMBOLS } from './primitives/icons/index'

function buildSpriteHtml(): string {
  return Object.entries(ICON_SYMBOLS).map(([id, svg]) => {
    const open = /<svg([^>]*)>/.exec(svg)?.[1] ?? ''
    const viewBox = /viewBox="([^"]+)"/.exec(open)?.[1] ?? '0 0 16 16'
    const carried = ['fill', 'stroke-width', 'stroke-linecap', 'stroke-linejoin']
      .map((name) => {
        const value = new RegExp(`${name}="([^"]+)"`).exec(open)?.[1]
        return value === undefined ? '' : ` ${name}="${value}"`
      })
      .join('')
    const inner = svg.replace(/<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '')
    return `<symbol id="${id}" viewBox="${viewBox}"${carried}>${inner}</symbol>`
  }).join('')
}

/** Hidden sprite markup rendered once by the guide host. */
export const ICON_SPRITE_HTML = buildSpriteHtml()
