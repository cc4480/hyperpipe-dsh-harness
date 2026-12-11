// Vendored types from the alpha.4 monorepo:
// packages/client/ui-sidebar-right/src/client/contract/slots.ts
// Only the two interfaces the guide section consumes are carried over; the
// rest of the original file is the framework's slot declaration table, which
// the host seam (../../seam/slots.ts) replaces.

/** One guide card as the guide's More menu lists it. */
export interface SidebarRightGuideActionEntry {
  /** Card id, `kind:entry id`. */
  readonly id: string
  /** Resolved card title. */
  readonly label: string
  /** False while the card is unpinned from the guide. */
  readonly pinned: boolean
}

/** Owner share of the guide's More menu rows. */
export interface SidebarRightGuideActionsOwnerProps {
  /** Guide cards in registry order; cards of kind `files` are never listed. */
  readonly entries: readonly SidebarRightGuideActionEntry[]
  /**
   * Open a card's tab type in the guide's place without changing its pin state.
   * @param id - Listed card id.
   */
  readonly onOpen: (id: string) => void
  /**
   * Show (true) or unpin (false) a guide card.
   * @param id - Listed card id.
   * @param pinned - Whether the card shows on the guide.
   */
  readonly onPinnedChange: (id: string, pinned: boolean) => void
  /** Close the More menu. */
  readonly onDismiss: () => void
}
