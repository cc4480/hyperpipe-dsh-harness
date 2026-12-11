# Anything theme

Sets the Anything brand on the DSH web client.

- Palette: ink `#0B0F14` / signal `#3DF5A3` / fog `#E8EEF4`, with a light counterpart.
- Overrides the 14 theme tokens for both color schemes.
- Replaces the sidebar brand mark and name with the Anything wildcard and wordmark.
- Adds the mark to the blank-session hero.
- Rewrites the document title to `anything` and both served `link[rel=icon]` entries to the wildcard; the shipped whale home frame is shadowed by id at priority -1.

## How the brand wins the single slots

The shipped `@deepseek-ai/dsh-client-ui-brand-official` plugin registers
`sidebar.brand.mark` and `sidebar.brand.name` at the default priority 0. The slots
service throws on a second registration at the *same* priority but renders the
*lowest* priority, so this theme registers both at priority -1 and the official
DeepSeek mark stays dormant. The same trick shadows `conversation.hero.frame` id
`pixel-whale` with a component that renders nothing.

## Static shell assets

`apply-dist-brand.sh` writes the wildcard favicon, PWA icons and manifest name into
the served `@deepseek-ai/dsh-web-frontend/dist` and retitles its `index.html`. Those
files live under `node_modules`, so `npm/pnpm install` of the package restores the
DeepSeek art until the script is run again. Originals are kept in
`$DSH_HOME/backups/dist-original-2026-11-30/`.

The client half needs no restart: plugin bundles are served from disk with a
content-hash `rev`, so a page reload picks up a changed `client.js`.
