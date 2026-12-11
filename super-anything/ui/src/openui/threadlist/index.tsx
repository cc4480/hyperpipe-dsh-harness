"use client";

/**
 * Custom thread list for the OpenUI AgentInterface sidebar.
 *
 * Package: @openuidev/react-ui 0.20.3 (`AgentInterface.ThreadList`, installed)
 * Slot:    src/openui/threadlist/
 *
 * The stock ThreadList renders one flat "Threads" section where each row has a
 * rename/delete menu. This module keeps the same chat-store contract
 * (`useThreadList` from @openuidev/react-headless) but adds:
 *
 *   - search    case-insensitive, multi-term filtering over thread titles
 *   - grouping  Today / Yesterday / Previous 7 days / Previous 30 days / Older
 *               (or one flat group), derived from `Thread.createdAt`
 *   - actions   inline rename, two-step delete, new chat, load more
 *   - model     pure `buildThreadListModel()` helpers usable without React
 *
 * It is self-contained: only React, the installed OpenUI packages and
 * lucide-react are imported. `BaseThreadList` re-exports the stock component
 * for callers that want the unmodified list.
 */

import {
  useThreadList,
  type Thread,
  type ThreadListActions,
  type ThreadListState,
} from "@openuidev/react-headless";
import { AgentInterface, Button, IconButton, Input, Skeleton } from "@openuidev/react-ui";
import {
  Check,
  ChevronDown,
  Ellipsis,
  MessageCircle,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash,
  X,
} from "lucide-react";
import {
  useCallback,
  useDeferredValue,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactElement,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import {
  buildThreadListModel,
  type ThreadGrouping,
  type ThreadListModel,
  type ThreadSort,
} from "./model";
import styles from "./threadlist.module.css";

export type { Thread, ThreadListActions, ThreadListState };

export * from "./model";

/* -------------------------------------------------------------------------- */
/* Hook                                                                       */
/* -------------------------------------------------------------------------- */

export interface UseThreadListModelOptions {
  initialQuery?: string;
  sort?: ThreadSort;
  grouping?: ThreadGrouping;
  now?: Date | number | string;
  /** Defer filtering to a low-priority render while the user types. */
  deferQuery?: boolean;
}

export interface ThreadListModelHandle extends ThreadListModel {
  threads: Thread[];
  selectedThreadId: string | null;
  isLoadingThreads: boolean;
  threadListError: Error | null;
  hasMoreThreads: boolean;
  setQuery: (query: string) => void;
  clearQuery: () => void;
  selectThread: (threadId: string) => void;
  renameThread: (threadId: string, title: string) => void;
  deleteThread: (threadId: string) => void;
  startNewThread: () => void;
  loadThreads: () => void;
  loadMoreThreads: () => void;
}

/**
 * Chat-store state (from `useThreadList`) merged with the typed search /
 * grouping model and the actions the panel exposes. Must be called inside an
 * `<AgentInterface>` / `<ChatProvider>` tree.
 */
export function useThreadListModel({
  initialQuery = "",
  sort = "recent",
  grouping = "recency",
  now,
  deferQuery = false,
}: UseThreadListModelOptions = {}): ThreadListModelHandle {
  const threads = useThreadList((state) => state.threads);
  const selectedThreadId = useThreadList((state) => state.selectedThreadId);
  const isLoadingThreads = useThreadList((state) => state.isLoadingThreads);
  const threadListError = useThreadList((state) => state.threadListError);
  const hasMoreThreads = useThreadList((state) => state.hasMoreThreads);
  const selectThread = useThreadList((state) => state.selectThread);
  const updateThread = useThreadList((state) => state.updateThread);
  const deleteThread = useThreadList((state) => state.deleteThread);
  const switchToNewThread = useThreadList((state) => state.switchToNewThread);
  const loadThreads = useThreadList((state) => state.loadThreads);
  const loadMoreThreads = useThreadList((state) => state.loadMoreThreads);

  const [query, setQuery] = useState(initialQuery);
  const deferredQuery = useDeferredValue(query);
  const effectiveQuery = deferQuery ? deferredQuery : query;

  const model = useMemo(
    () => buildThreadListModel({ threads, query: effectiveQuery, sort, grouping, now }),
    [threads, effectiveQuery, sort, grouping, now],
  );

  const renameThread = useCallback(
    (threadId: string, title: string) => {
      const thread = threads.find((candidate) => candidate.id === threadId);
      const trimmed = title.trim();
      if (!thread || trimmed.length === 0 || trimmed === thread.title) return;
      updateThread({ ...thread, title: trimmed });
    },
    [threads, updateThread],
  );

  const clearQuery = useCallback(() => setQuery(""), []);

  return {
    ...model,
    threads,
    selectedThreadId,
    isLoadingThreads,
    threadListError,
    hasMoreThreads,
    setQuery,
    clearQuery,
    selectThread,
    renameThread,
    deleteThread,
    startNewThread: switchToNewThread,
    loadThreads,
    loadMoreThreads,
  };
}

/* -------------------------------------------------------------------------- */
/* Components                                                                 */
/* -------------------------------------------------------------------------- */

const THREAD_SKELETON_WIDTHS = ["78%", "62%", "86%", "70%"] as const;
const UNTITLED_THREAD = "Untitled chat";
/** Space kept between the actions menu and the window edges, in px. */
const MENU_GUTTER = 8;
/** Rough height of the two-item menu, used to decide whether it opens up. */
const MENU_ESTIMATED_HEIGHT = 92;

interface MenuPosition {
  top?: number;
  bottom?: number;
  right: number;
}

function cx(...values: Array<string | false | null | undefined>): string {
  return values.filter(Boolean).join(" ");
}

function ThreadListSkeleton(): ReactElement {
  return (
    <div className={styles.skeleton} role="status" aria-live="polite" aria-label="Loading chats">
      <Skeleton height="12px" width="48px" />
      {THREAD_SKELETON_WIDTHS.map((width, index) => (
        <div className={styles.skeletonRow} key={`${width}-${index}`} aria-hidden="true">
          <Skeleton height="14px" width={width} />
        </div>
      ))}
    </div>
  );
}

function DefaultEmptyState({ onNewThread }: { onNewThread: () => void }): ReactElement {
  return (
    <div className={styles.empty}>
      <MessageCircle className={styles.emptyIcon} size={20} aria-hidden="true" />
      <p className={styles.emptyTitle}>No chats yet</p>
      <p className={styles.emptyText}>Start a conversation and it will show up here.</p>
      <Button variant="tertiary" size="extra-small" iconLeft={<Plus size="1em" />} onClick={onNewThread}>
        New chat
      </Button>
    </div>
  );
}

function DefaultNoResults({ query, onClear }: { query: string; onClear: () => void }): ReactElement {
  return (
    <div className={styles.empty}>
      <Search className={styles.emptyIcon} size={20} aria-hidden="true" />
      <p className={styles.emptyTitle}>No chats match &ldquo;{query.trim()}&rdquo;</p>
      <p className={styles.emptyText}>Try a shorter search, or clear it to see every chat.</p>
      <Button variant="tertiary" size="extra-small" iconLeft={<X size="1em" />} onClick={onClear}>
        Clear search
      </Button>
    </div>
  );
}

interface ThreadRowProps {
  thread: Thread;
  selected: boolean;
  onSelect: (thread: Thread) => void;
  onRename: (threadId: string, title: string) => void;
  onDelete: (threadId: string) => void;
}

function ThreadRow({ thread, selected, onSelect, onRename, onDelete }: ThreadRowProps): ReactElement {
  const [menuPosition, setMenuPosition] = useState<MenuPosition | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [draft, setDraft] = useState(thread.title);

  const menuOpen = menuPosition !== null;
  const menuId = useId();
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const renameInputRef = useRef<HTMLInputElement>(null);

  const closeMenu = useCallback((restoreFocus: boolean) => {
    setMenuPosition(null);
    setConfirmingDelete(false);
    if (restoreFocus) triggerRef.current?.focus();
  }, []);

  /** Anchor the portal menu to the trigger, flipping above when space is short. */
  const openMenu = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUpward = spaceBelow < MENU_ESTIMATED_HEIGHT + MENU_GUTTER && rect.top > spaceBelow;
    setMenuPosition({
      top: openUpward ? undefined : rect.bottom + 4,
      bottom: openUpward ? window.innerHeight - rect.top + 4 : undefined,
      right: Math.max(MENU_GUTTER, window.innerWidth - rect.right),
    });
  }, []);

  // Move focus into the menu as soon as it opens.
  useEffect(() => {
    if (!menuOpen) return;
    menuRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
  }, [menuOpen]);

  // Close on click outside the trigger/menu.
  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (menuRef.current?.contains(target) || triggerRef.current?.contains(target)) return;
      closeMenu(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [menuOpen, closeMenu]);

  // The menu is position: fixed, so any scroll or resize would detach it.
  useEffect(() => {
    if (!menuOpen) return;
    const close = () => closeMenu(false);
    window.addEventListener("resize", close);
    window.addEventListener("scroll", close, true);
    return () => {
      window.removeEventListener("resize", close);
      window.removeEventListener("scroll", close, true);
    };
  }, [menuOpen, closeMenu]);

  // Escape closes from anywhere in the row while the menu is open.
  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      closeMenu(true);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [menuOpen, closeMenu]);

  useEffect(() => {
    if (renaming) renameInputRef.current?.select();
  }, [renaming]);

  const handleMenuKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp" && event.key !== "Home" && event.key !== "End") {
      return;
    }
    event.preventDefault();
    const items = Array.from(
      menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [],
    );
    if (items.length === 0) return;

    const current = items.indexOf(document.activeElement as HTMLElement);
    let next = 0;
    if (event.key === "ArrowDown") next = current < 0 ? 0 : (current + 1) % items.length;
    else if (event.key === "ArrowUp") next = current <= 0 ? items.length - 1 : current - 1;
    else if (event.key === "End") next = items.length - 1;
    items[next]?.focus();
  };

  const startRename = () => {
    setDraft(thread.title);
    closeMenu(false);
    setRenaming(true);
  };

  const cancelRename = () => {
    setRenaming(false);
    setDraft(thread.title);
  };

  const submitRename = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = draft.trim();
    if (trimmed.length > 0 && trimmed !== thread.title) onRename(thread.id, trimmed);
    setRenaming(false);
  };

  const trimmedDraft = draft.trim();
  const canSaveRename = trimmedDraft.length > 0 && trimmedDraft !== thread.title;
  const displayTitle = thread.title || UNTITLED_THREAD;

  if (renaming) {
    return (
      <li className={styles.groupItem}>
        <form className={styles.renameForm} onSubmit={submitRename}>
          <Input
            ref={renameInputRef}
            autoFocus
            className={styles.renameInput}
            size="small"
            value={draft}
            maxLength={200}
            aria-label="Chat title"
            placeholder={UNTITLED_THREAD}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== "Escape") return;
              event.stopPropagation();
              cancelRename();
            }}
          />
          <IconButton
            type="submit"
            icon={<Check size="1em" />}
            size="2-extra-small"
            variant="tertiary"
            aria-label="Save title"
            disabled={!canSaveRename}
          />
          <IconButton
            type="button"
            icon={<X size="1em" />}
            size="2-extra-small"
            variant="tertiary"
            aria-label="Cancel rename"
            onClick={cancelRename}
          />
        </form>
      </li>
    );
  }

  return (
    <li className={styles.groupItem}>
      <div
        className={cx(
          styles.row,
          selected && styles.rowSelected,
          menuOpen && styles.rowMenuOpen,
          thread.isPending && styles.rowPending,
        )}
        aria-busy={thread.isPending || undefined}
      >
        <button
          type="button"
          className={styles.threadButton}
          onClick={() => onSelect(thread)}
          aria-current={selected ? "true" : undefined}
          title={displayTitle}
        >
          <MessageCircle className={styles.threadIcon} size="1em" aria-hidden="true" />
          <span className={styles.threadTitle}>{displayTitle}</span>
        </button>

        <IconButton
          ref={triggerRef}
          className={styles.menuTrigger}
          icon={<Ellipsis size="1em" />}
          size="2-extra-small"
          variant="tertiary"
          aria-label={`Actions for ${displayTitle}`}
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          aria-controls={menuOpen ? menuId : undefined}
          disabled={thread.isPending}
          onClick={() => (menuOpen ? closeMenu(false) : openMenu())}
        />

        {menuPosition
          ? createPortal(
              <div
                ref={menuRef}
                id={menuId}
                role="menu"
                aria-label={`Actions for ${displayTitle}`}
                className={styles.menu}
                style={menuPosition}
                onKeyDown={handleMenuKeyDown}
              >
                <button type="button" role="menuitem" className={styles.menuItem} onClick={startRename}>
                  <Pencil size="1em" aria-hidden="true" />
                  Rename
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className={cx(styles.menuItem, styles.menuItemDanger)}
                  onClick={() => {
                    if (!confirmingDelete) {
                      setConfirmingDelete(true);
                      return;
                    }
                    closeMenu(false);
                    onDelete(thread.id);
                  }}
                >
                  <Trash size="1em" aria-hidden="true" />
                  {confirmingDelete ? "Click again to delete" : "Delete"}
                </button>
              </div>,
              document.body,
            )
          : null}
      </div>
    </li>
  );
}

export interface ThreadListPanelProps {
  className?: string;
  /** Heading shown above the search field. */
  title?: string;
  searchPlaceholder?: string;
  defaultQuery?: string;
  sort?: ThreadSort;
  grouping?: ThreadGrouping;
  /** Show the search field. Defaults to true. */
  showSearch?: boolean;
  /** Show the "new chat" button in the header. Defaults to true. */
  showNewChat?: boolean;
  /** Show the "load older chats" button when the store has more. Defaults to true. */
  showLoadMore?: boolean;
  /** Call `loadThreads()` on mount. Defaults to true (mirrors the stock list). */
  loadOnMount?: boolean;
  /** Reference time for the recency groups. Defaults to the current time. */
  now?: Date | number | string;
  /** Replaces the "no chats yet" state. */
  emptyState?: ReactNode;
  /** Replaces the "no search results" state. */
  noResultsState?: ReactNode;
  onSelectThread?: (thread: Thread) => void;
  onNewThread?: () => void;
}

/**
 * The customized thread list. Mount it inside the AgentInterface sidebar
 * (see INTEGRATION.md); it reads and writes the chat store through
 * `useThreadListModel`.
 */
export function ThreadListPanel({
  className,
  title = "Chats",
  searchPlaceholder = "Search chats",
  defaultQuery = "",
  sort = "recent",
  grouping = "recency",
  showSearch = true,
  showNewChat = true,
  showLoadMore = true,
  loadOnMount = true,
  now,
  emptyState,
  noResultsState,
  onSelectThread,
  onNewThread,
}: ThreadListPanelProps): ReactElement {
  const {
    query,
    groups,
    threads,
    matchCount,
    totalCount,
    isFiltering,
    selectedThreadId,
    isLoadingThreads,
    threadListError,
    hasMoreThreads,
    setQuery,
    clearQuery,
    selectThread,
    renameThread,
    deleteThread,
    startNewThread,
    loadThreads,
    loadMoreThreads,
  } = useThreadListModel({
    initialQuery: defaultQuery,
    sort,
    grouping,
    now,
    deferQuery: true,
  });

  const [hasRequested, setHasRequested] = useState(!loadOnMount);

  useEffect(() => {
    if (!loadOnMount) return;
    setHasRequested(true);
    loadThreads();
  }, [loadOnMount, loadThreads]);

  const handleSelect = useCallback(
    (thread: Thread) => {
      selectThread(thread.id);
      onSelectThread?.(thread);
    },
    [selectThread, onSelectThread],
  );

  const handleNewThread = useCallback(() => {
    startNewThread();
    onNewThread?.();
  }, [startNewThread, onNewThread]);

  const isInitialLoading = !hasRequested || (isLoadingThreads && threads.length === 0);
  const showEmpty = !isInitialLoading && !threadListError && threads.length === 0;
  const showNoResults = !isInitialLoading && !showEmpty && isFiltering && matchCount === 0;

  return (
    <section className={cx(styles.panel, className)} aria-label={title}>
      <header className={styles.header}>
        <div className={styles.headerRow}>
          <h2 className={styles.title}>{title}</h2>
          {showNewChat ? (
            <IconButton
              icon={<Plus size="1em" />}
              size="2-extra-small"
              variant="tertiary"
              aria-label="New chat"
              onClick={handleNewThread}
            />
          ) : null}
        </div>

        {showSearch ? (
          <div className={styles.searchRow} role="search">
            <Search className={styles.searchIcon} size={14} aria-hidden="true" />
            <Input
              className={styles.searchInput}
              type="search"
              size="small"
              value={query}
              placeholder={searchPlaceholder}
              aria-label="Search chats"
              autoComplete="off"
              spellCheck={false}
              enterKeyHint="search"
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key !== "Escape") return;
                event.stopPropagation();
                if (query.length > 0) clearQuery();
                else event.currentTarget.blur();
              }}
            />
            {query.length > 0 ? (
              <IconButton
                className={styles.searchClear}
                icon={<X size="1em" />}
                size="2-extra-small"
                variant="tertiary"
                aria-label="Clear search"
                onClick={clearQuery}
              />
            ) : null}
          </div>
        ) : null}

        {isFiltering ? (
          <p className={styles.resultCount} role="status" aria-live="polite">
            {matchCount} of {totalCount} {totalCount === 1 ? "chat" : "chats"}
          </p>
        ) : null}
      </header>

      <div className={styles.list}>
        {threadListError ? (
          <div className={styles.error} role="alert">
            <p className={styles.errorText}>Could not load chats: {threadListError.message}</p>
            <Button
              variant="tertiary"
              size="extra-small"
              iconLeft={<RotateCcw size="1em" />}
              onClick={loadThreads}
              disabled={isLoadingThreads}
            >
              Retry
            </Button>
          </div>
        ) : null}

        {isInitialLoading ? (
          <ThreadListSkeleton />
        ) : showEmpty ? (
          emptyState ?? <DefaultEmptyState onNewThread={handleNewThread} />
        ) : showNoResults ? (
          noResultsState ?? <DefaultNoResults query={query} onClear={clearQuery} />
        ) : (
          <>
            {groups.map((group) => (
              <section key={group.key} className={styles.group} aria-label={group.label}>
                <h3 className={styles.groupLabel}>
                  <span>{group.label}</span>
                  <span className={styles.groupCount}>{group.threads.length}</span>
                </h3>
                <ul className={styles.groupList}>
                  {group.threads.map((thread) => (
                    <ThreadRow
                      key={thread.id}
                      thread={thread}
                      selected={thread.id === selectedThreadId}
                      onSelect={handleSelect}
                      onRename={renameThread}
                      onDelete={deleteThread}
                    />
                  ))}
                </ul>
              </section>
            ))}

            {showLoadMore && !isFiltering && hasMoreThreads ? (
              <Button
                className={styles.loadMore}
                variant="tertiary"
                size="extra-small"
                iconLeft={<ChevronDown size="1em" />}
                onClick={loadMoreThreads}
                disabled={isLoadingThreads}
              >
                Load older chats
              </Button>
            ) : null}
          </>
        )}
      </div>
    </section>
  );
}

/**
 * The stock OpenUI thread list, re-exported unchanged. Useful as a fallback or
 * when only the surrounding layout is customized.
 */
export const BaseThreadList = AgentInterface.ThreadList;
export type BaseThreadListProps = ComponentProps<typeof BaseThreadList>;
