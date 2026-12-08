// Type contract for `@deepseek-ai/dsh-client-ui-primitives/client` (JsonTreeProps,
// JsonTreeLabels, MarkdownLabels verbatim from packages/client/ui-primitives/src)
// plus the runtime seam declarations appended at the end of the file.

/* verbatim from packages/client/ui-primitives/src/client/JsonTree.tsx */
export interface JsonTreeProps {
  /** Parsed JSON object or array. */
  data: object | unknown[]
  /** Accessible label for the tree. */
  label: string
  /** Optional positioning class owned by the caller. */
  className?: string | undefined
  /** Maximum visible lines per collapsed string; defaults to 3. */
  collapsedStringLines?: number
  /** Optional wrap toggle; each expansion reads the shared default without changing other open strings. */
  stringWrapping?: {
    /** Localized label for the wrapping toggle. */
    label: string
    /** Read the wrapping preference when a string is expanded. @returns Whether to wrap long lines. */
    getDefault: () => boolean
    /** Remember a user toggle for future expansions. @param wrapped - Whether to wrap long lines. */
    setDefault: (wrapped: boolean) => void
  } | undefined
  /** Whether JSON rows expose copy actions. */
  copyable?: boolean
  /** Whether the top-level object or array is always expanded. */
  expandTopLevel?: boolean
  /** Localized display copy supplied by the owning render site. */
  labels: JsonTreeLabels
}

/* verbatim from packages/client/ui-primitives/src/client/JsonTree.tsx */
export interface JsonTreeLabels {
  /** Menu item: copy the raw primitive value. */
  copyValue: string
  /** Menu item: copy the value as compact JSON (primitive rows). */
  copyJson: string
  /** Menu item: copy the property path. */
  copyPath: string
  /** Menu item: copy the value as pretty-printed JSON. */
  copyPrettyJson: string
  /** Menu item: copy the value as compact JSON (object rows). */
  copyCompactJson: string
  /** Copy-button state label after a successful copy. */
  copied: string
  /** Copy-button state label after a failed copy. */
  copyFailed: string
  /** Expander aria label while expanded. */
  collapseNode: string
  /** Expander aria label while collapsed. */
  expandNode: string
  /** Copy-button tooltip, given the current action label. */
  copyButtonTitle: (action: string) => string
}

/* verbatim from packages/client/ui-primitives/src/client/markdown/render.tsx */
export interface MarkdownLabels {
  code: MarkdownCodeLabels
  footnotes: string
}

/* Stage-2 seam: runtime surface of @deepseek-ai/dsh-client-ui-primitives/client.
   Stage 2 vendors the real components from packages/client/ui-primitives
   (Tooltip and IconSearchOutlineRegular already exist verbatim in
   ../../right/guide/primitives/). Declarations only — no implementations. */
import type { ComponentType, ReactNode } from 'react'
export interface PrimitiveIconProps { readonly size?: number, readonly className?: string }
export declare const IconCheckOutlineRegular: (props: PrimitiveIconProps) => ReactNode
export declare const IconChevronRightOutlineRegular: (props: PrimitiveIconProps) => ReactNode
export declare const IconCodeOutlineRegular: (props: PrimitiveIconProps) => ReactNode
export declare const IconWrapLinesOutlineRegular: (props: PrimitiveIconProps) => ReactNode
export declare const IconCopyOutlineRegular: (props: PrimitiveIconProps) => ReactNode
export declare const IconSettingsOutlineRegular: (props: PrimitiveIconProps) => ReactNode
export declare const IconSparkleRegular: (props: PrimitiveIconProps) => ReactNode
export declare const IconUserOutlineRegular: (props: PrimitiveIconProps) => ReactNode
export declare const IconSearchOutlineRegular: (props: PrimitiveIconProps) => ReactNode
export declare const CodeBlock: ComponentType<any>
export declare const FileTypeIcon: ComponentType<any>
export declare const JsonTree: ComponentType<any>
export declare const MarkdownText: ComponentType<any>
export declare const StateDot: ComponentType<any>
export declare const Tooltip: ComponentType<any>
/* signature verbatim from packages/client/ui-primitives/src/client/FileTypeIcon.tsx */
export declare function fileExtension(path: string): string
/* signature verbatim from packages/client/ui-primitives/src/client/file-size.ts */
export declare function fileSizeText(bytes: number): string
/* signature verbatim from packages/client/ui-primitives/src/client/clipboard.ts */
export declare function writeClipboard(text: string): Promise<boolean>
/* signature verbatim from packages/client/ui-primitives/src/client/markdown/plain-text.ts */
export declare function extractMarkdownPlainText(
  markdown: string,
  options?: MarkdownPlainTextOptions,
): string

/* verbatim from packages/client/ui-primitives/src/client/markdown/plain-text.ts */
export type MarkdownPlainTextMode = 'all' | 'first-line' | 'first-paragraph'

/* verbatim from packages/client/ui-primitives/src/client/markdown/plain-text.ts */
export interface MarkdownPlainTextOptions {
  /** Projection boundary; defaults to the complete document. */
  mode?: MarkdownPlainTextMode
}

/* verbatim from packages/client/ui-primitives/src/client/file-drag-actions.ts */
/** Presentation sees preparation and feedback; transport selection belongs to the plugin. */
export interface FileDragActions {
  /** @param source - file content and export name. @param signal - preparation cancellation. @returns the ready start/release operation. */
  prepare(source: FileDragSource, signal: AbortSignal): Promise<PreparedFileDrag>
  /** Display the plugin's localized retry message, independently of the originating component. */
  reportFailure(): void
}

/* verbatim from packages/client/ui-primitives/src/client/ImageLightbox.tsx */
/** Lightbox strings the owner resolves from its own locale namespace. */
export interface ImageLightboxLabels {
  /** Accessible name of the preview dialog. */
  dialog: string
  /** Accessible label of the close control. */
  close: string
}
