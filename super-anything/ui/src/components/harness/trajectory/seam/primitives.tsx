// Host seam for the @deepseek-ai/dsh-client-ui-primitives/client runtime names
// the trajectory clone imports. STAGE 2: every name below is the REAL
// ui-primitives implementation, vendored verbatim under ./primitives/
// (77 files copied from packages/client/ui-primitives/src/client plus the
// dsh-util-code-language / dsh-util-file-drag / dsh-brand leaves they pull;
// 74 byte-identical, 3 differing only in one import-specifier line each —
// the full list is in the stage-2 report) and re-exported here. The four
// stage-1 placeholder icon names that do not exist in the real icons module
// (IconArrowLeftOutlineRegular, IconArrowUpOutlineRegular,
// IconExclamationCircleOutlineRegular, IconFileOutlineRegular) are gone: no
// clone file imports them.
export { CodeBlock } from './primitives/markdown/CodeBlock.tsx'
export { FileTypeIcon, fileExtension } from './primitives/FileTypeIcon.tsx'
export { JsonTree } from './primitives/JsonTree.tsx'
export type { JsonTreeProps, JsonTreeLabels } from './primitives/JsonTree.tsx'
export { MarkdownText } from './primitives/markdown/MarkdownText.tsx'
export type { MarkdownLabels } from './primitives/markdown/MarkdownText.tsx'
export { StateDot } from './primitives/StateDot.tsx'
export { Tooltip } from './primitives/Tooltip.tsx'
export { writeClipboard } from './primitives/clipboard.ts'
export { extractMarkdownPlainText } from './primitives/markdown/plain-text.ts'
export { fileSizeText } from './primitives/file-size.ts'
export {
  IconCheckOutlineRegular,
  IconChevronDownOutlineRegular,
  IconChevronRightOutlineRegular,
  IconCodeOutlineRegular,
  IconCopyOutlineRegular,
  IconLoadingOutlineRegular,
  IconSearchOutlineRegular,
  IconSettingsOutlineRegular,
  IconSparkleRegular,
  IconUserOutlineRegular,
  IconWrapLinesOutlineRegular,
} from './primitives/icons/index.tsx'
