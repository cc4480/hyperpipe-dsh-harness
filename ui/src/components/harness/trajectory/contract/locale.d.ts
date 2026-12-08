// Augmentation-only import target for `@deepseek-ai/dsh-client-locale/client`.
// In the original, this import only pulls the locale plugin's Context merge
// (ctx.locale) into the program. The clone's cordis contract declares that
// member directly, so nothing else is needed here.
// Stage-2 seam: kept as an empty module so the verbatim clone resolves.


/* Common vocabulary key union — verbatim key set from packages/client/locale/src/locales/zh.ts (CommonKey = keyof typeof zh). */
export type CommonKey = 'ok' | 'cancel' | 'close' | 'copy' | 'copied' | 'codeBlock.title' | 'codeBlock.wrap' | 'codeBlock.unwrap' | 'copy.failed' | 'copy.value' | 'copy.json' | 'copy.path' | 'copy.prettyJson' | 'copy.compactJson' | 'copy.optionsHint' | 'retry' | 'loading' | 'load.failed' | 'submit' | 'submitting' | 'next' | 'previous' | 'skip' | 'delete' | 'edit' | 'save' | 'search' | 'more' | 'collapse' | 'expand' | 'back' | 'brand.localBuild' | 'workspace.defaultName' | 'unknown' | 'none' | 'truncated' | 'json.label' | 'markdown.footnotes' | 'markdown.truncatedCharacters' | 'number.thousand' | 'number.million'

/* verbatim augmentation from packages/client/locale/src/client/index.ts */
declare module '@deepseek-ai/dsh-client-ui-slots/client' {
  interface LocaleNamespaceMap {
    /** Shared cross-feature vocabulary, consulted by the lookup chain after the entry's own namespace misses. */
    common: CommonKey
  }
}
