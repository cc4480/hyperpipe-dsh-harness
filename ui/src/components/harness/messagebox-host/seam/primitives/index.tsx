// Host seam surface for `@deepseek-ai/dsh-client-ui-primitives/client`
// (messagebox seat trees). Every export is an alpha.4 ui-primitives file
// vendored verbatim: the components the guide seam already vendored are
// re-exported from that seam (Menu, MenuSurface, Button, Tooltip and the
// icon set), and the seat's remaining primitives were copied into this
// folder from packages/client/ui-primitives/src/client (their relative
// imports of Button / icons / pointer-grace / useModalLayer were repointed
// at the guide seam copies — the only edits in those files).
export { Menu, MenuItemButton } from "../../../right/guide/primitives/Menu.tsx";
export type { MenuEntry } from "../../../right/guide/primitives/Menu.tsx";
export { MenuSurface } from "../../../right/guide/primitives/MenuSurface.tsx";
export { Button } from "../../../right/guide/primitives/Button.tsx";
export type { ButtonVariant } from "../../../right/guide/primitives/Button.tsx";
export { Tooltip } from "../../../right/guide/primitives/Tooltip.tsx";
export { ShortcutKeys } from "../../../right/guide/primitives/ShortcutKeys.tsx";
export type { IconProps } from "../../../right/guide/primitives/icons/props.ts";
export {
  IconAgentPresetOutlineRegular,
  IconBrowseOutlineRegular,
  IconCheckOutlineRegular,
  IconChevronDownOutlineRegular,
  IconChevronLeftOutlineRegular,
  IconChevronRightOutlineRegular,
  IconCloseCircleFillRegular,
  IconCloseFillRegular,
  IconCloseOutlineRegular,
  IconDataOutlineRegular,
  IconListPenOutlineRegular,
  IconPanelLeftOutlineRegular,
  IconPlanOutlineRegular,
  IconPlusOutlineRegular,
  IconRefreshOutlineRegular,
  IconSearchOutlineRegular,
  IconUsersOutlineRegular,
  IconWarningOutlineRegular,
  IconWarningOutlineMedium,
  IconArchiveCheckOutlineRegular,
  IconArchiveOffOutlineRegular,
  IconArchiveOutlineRegular,
  IconBranchOutlineRegular,
  IconChevronsUpDownOutlineRegular,
  IconClockOutlineRegular,
  IconCopyOutlineRegular,
  IconEditOutlineRegular,
  IconFlatListOutlineRegular,
  IconFolderCloseRegular,
  IconFolderOpenRegular,
  IconMailReadOutlineRegular,
  IconMailUnreadOutlineRegular,
  IconNewChatOutlineRegular,
  IconPinFillRegular,
  IconPinOutlineRegular,
  IconProjectAddOutlineRegular,
  IconQueueOutlineRegular,
  IconSlidersTwoOutlineRegular,
  IconTrashOutlineRegular,
  IconTriangleRightFillRegular,
  IconUnarchiveOutlineRegular,
  IconWorkspaceTreeOutlineRegular,
} from "../../../right/guide/primitives/icons/index.tsx";
export { writeClipboard } from "./clipboard.ts";

export { Input } from "./Input.tsx";
export { Tag } from "./Tag.tsx";
export type { TagTone } from "./Tag.tsx";
export { Toast } from "./Toast.tsx";
export { Switch } from "./Switch.tsx";
export { Modal } from "./Modal.tsx";
export { DisclosureRow } from "./DisclosureRow.tsx";
export type { DisclosureRowProps } from "./DisclosureRow.tsx";
export { TextShimmer } from "./TextShimmer.tsx";
export type { TextShimmerProps } from "./TextShimmer.tsx";
export { RiskConfirmation } from "./RiskConfirmation.tsx";
export type { RiskConfirmationProps } from "./RiskConfirmation.tsx";
export { MenuGroup, observeStickyMenuGroups } from "./MenuGroup.tsx";
export {
  PermissionIconAutoReviewMedium,
  PermissionIconAutoReviewRegular,
  PermissionIconFullAccessMedium,
  PermissionIconFullAccessRegular,
  PermissionIconReadOnlyMedium,
  PermissionIconReadOnlyRegular,
  PermissionIconWorkspaceWriteMedium,
  PermissionIconWorkspaceWriteRegular,
} from "./PermissionIcon.tsx";
export { StateDot } from "./StateDot.tsx";
export type { StateDotState } from "./StateDot.tsx";
export { FileTypeIcon, classifyFileType, fileExtension } from "./FileTypeIcon.tsx";
export type { FileType, FileTypeIconProps, FileTypeKind } from "./FileTypeIcon.tsx";
export { HoverCard } from "./HoverCard.tsx";
export { HoverCardGroup } from "./HoverCardGroup.tsx";
export { SegmentedTabs } from "./SegmentedTabs.tsx";
export type { SegmentedTab } from "./SegmentedTabs.tsx";
export { MarkdownText } from "./markdown/MarkdownText.tsx";
export { extractMarkdownPlainText } from "./markdown/plain-text.ts";
export type {
  MarkdownPlainTextMode,
  MarkdownPlainTextOptions,
} from "./markdown/plain-text.ts";
export { MarqueeText, useHoverMarquee } from "./Marquee.tsx";
export { useRowDragPreview } from "./useRowDragPreview.ts";
export { relativeTime } from "./relative-time.ts";
export type { RelativeTime, RelativeTimeUnit } from "./relative-time.ts";
export { AnimatedRows } from "./AnimatedRows.tsx";
export type { AnimatedRowsProps } from "./AnimatedRows.tsx";

/* Agent AR Phase 4: vendored verbatim from alpha.4 ui-primitives —
   the full icon set module (icons/), the shiki highlight engine
   (highlight.ts + code-highlighting.ts + code-language.ts), and the
   InspectButton / PathLabel components, for the deliverables clone. */
export {
  IconChevronUpOutlineRegular, IconDeliverDocRegular, IconCompareSplitOutlineRegular,
  IconInspectOutlineRegular, IconNowrapFillRegular, IconWrapFillRegular,
} from "./icons/index.tsx";
export { InspectButton } from "./InspectButton.tsx";
export { PathLabel } from "./PathLabel.tsx";
export { languageForPath, useCodeHighlighter, CODE_HIGHLIGHT_EXTENSIONS } from "./code-highlighting.ts";
export type { CodeHighlighter, HighlightSpan } from "./code-highlighting.ts";

/* Verbatim from ui-primitives markdown/render.tsx (Agent AR Phase 4). */
export interface MarkdownFileMentions {
  resolve(value: string): {
    open: () => void;
    contextMenuProps?: Pick<import("react").HTMLAttributes<HTMLElement>, "onContextMenu" | "onKeyDown" | "tabIndex">;
    label: string;
    title: string;
  } | undefined;
}
