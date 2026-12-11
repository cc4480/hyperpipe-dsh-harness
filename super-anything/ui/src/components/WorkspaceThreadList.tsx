"use client";

// Sidebar thread list grouped by workspace. Replaces OpenUI's ThreadList
// (which can only show a title) inside <AgentInterface.Sidebar>: one section
// per workspace folder, each thread listed under the workspace it works in.
// Rows reuse OpenUI's own thread-button classes so they look the same; the
// row menu adds "Move to" next to Rename and Delete.

import { IconButton, useNav, useThreadList } from "@openuidev/react-ui";
import { EllipsisIcon, FolderIcon, MessageCircle } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import type { WorkspaceView } from "@deepseek-ai/dsh-api-workspace-controller/client";
import { moveThreadToWorkspace, threadWorkspaceId } from "@/lib/appStorage";
import { refreshWorkspaceRegistry, useWorkspaces } from "@/components/harness/workspace-host/binding.tsx";

type ListedThread = { id: string; title: string; createdAt: string | number; isPending?: boolean };

const NO_WORKSPACE = "__none__";

function ThreadRow({ thread, workspaces }: { thread: ListedThread; workspaces: readonly WorkspaceView[] }) {
  const selectedThreadId = useThreadList((s) => s.selectedThreadId);
  const selectThread = useThreadList((s) => s.selectThread);
  const deleteThread = useThreadList((s) => s.deleteThread);
  const updateThread = useThreadList((s) => s.updateThread);
  const loadThreads = useThreadList((s) => s.loadThreads);
  const nav = useNav();
  const [menuOpen, setMenuOpen] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [draft, setDraft] = useState(thread.title);
  const [error, setError] = useState<string | null>(null);
  const rowRef = useRef<HTMLDivElement | null>(null);
  const currentWs = threadWorkspaceId(thread as never);

  useEffect(() => {
    if (!menuOpen) return;
    const close = (e: MouseEvent) => {
      if (rowRef.current && !rowRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [menuOpen]);

  const commitRename = () => {
    setRenaming(false);
    const title = draft.trim();
    if (title && title !== thread.title) updateThread({ ...thread, title } as never);
  };

  const move = (workspaceId: string) => {
    setMenuOpen(false);
    setError(null);
    void moveThreadToWorkspace(thread.id, workspaceId)
      .then(() => {
        loadThreads();
        refreshWorkspaceRegistry();
      })
      .catch((err: unknown) => setError(err instanceof Error ? err.message : String(err)));
  };

  const onRenameKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") commitRename();
    if (e.key === "Escape") {
      setDraft(thread.title);
      setRenaming(false);
    }
  };

  return (
    <div
      ref={rowRef}
      className={[
        "openui-agent-thread-button",
        selectedThreadId === thread.id ? "openui-agent-thread-button--selected" : "",
        menuOpen ? "openui-agent-thread-button--actions-open" : "",
      ].join(" ")}
      style={{ position: "relative" }}
      title={error ?? undefined}
    >
      {renaming ? (
        <input
          className="sa-ws-rename"
          autoFocus
          value={draft}
          aria-label="Rename chat"
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commitRename}
          onKeyDown={onRenameKey}
        />
      ) : (
        <button
          type="button"
          className="openui-agent-thread-button-title"
          onClick={() => {
            selectThread(thread.id);
            if (nav.path !== undefined) nav.navigate(undefined);
          }}
        >
          <MessageCircle className="openui-agent-thread-button-icon" size="1em" aria-hidden="true" />
          <span className="openui-agent-thread-button-label">{error ? `⚠ ${thread.title}` : thread.title}</span>
        </button>
      )}
      <IconButton
        className="openui-agent-thread-button-dropdown-trigger"
        icon={<EllipsisIcon size="1em" />}
        size="2-extra-small"
        variant="tertiary"
        aria-label="Thread actions"
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((o) => !o)}
      />
      {menuOpen ? (
        <div className="sa-ws-menu" role="menu">
          <button type="button" role="menuitem" onClick={() => { setMenuOpen(false); setDraft(thread.title); setRenaming(true); }}>Rename</button>
          <div className="sa-ws-menu-label">Move to workspace</div>
          {workspaces.map((w) => (
            <button
              key={w.workspaceId}
              type="button"
              role="menuitemradio"
              aria-checked={currentWs === w.workspaceId}
              disabled={currentWs === w.workspaceId}
              title={w.path}
              onClick={() => move(w.workspaceId as string)}
            >
              <FolderIcon size={12} aria-hidden="true" /> {w.title || w.path}{currentWs === w.workspaceId ? " ✓" : ""}
            </button>
          ))}
          <button type="button" role="menuitem" className="sa-ws-menu-danger" onClick={() => { setMenuOpen(false); deleteThread(thread.id); }}>Delete</button>
        </div>
      ) : null}
    </div>
  );
}

export function WorkspaceThreadList() {
  const threads = useThreadList((s) => s.threads) as ListedThread[];
  const isLoadingThreads = useThreadList((s) => s.isLoadingThreads);
  const loadThreads = useThreadList((s) => s.loadThreads);
  const workspaces = useWorkspaces((s) => s.items) as readonly WorkspaceView[];
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  useEffect(() => {
    loadThreads();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const groups = useMemo(() => {
    const byWs = new Map<string, ListedThread[]>();
    for (const t of threads) {
      const key = threadWorkspaceId(t as never) ?? NO_WORKSPACE;
      const known = key === NO_WORKSPACE || workspaces.some((w) => w.workspaceId === key);
      const bucket = known ? key : NO_WORKSPACE;
      byWs.set(bucket, [...(byWs.get(bucket) ?? []), t]);
    }
    const ordered = workspaces
      .filter((w) => byWs.has(w.workspaceId as string))
      .map((w) => ({ id: w.workspaceId as string, title: w.title || w.path, path: w.path, threads: byWs.get(w.workspaceId as string) ?? [] }));
    if (byWs.has(NO_WORKSPACE)) {
      ordered.push({ id: NO_WORKSPACE, title: "No workspace", path: "Chats from before workspaces. Use ⋯ › Move to workspace.", threads: byWs.get(NO_WORKSPACE) ?? [] });
    }
    return ordered;
  }, [threads, workspaces]);

  if (isLoadingThreads && threads.length === 0) {
    return <div className="openui-agent-thread-list" role="status" aria-label="Loading threads" />;
  }

  return (
    <div className="openui-agent-thread-list sa-ws-thread-list">
      <div className="openui-agent-thread-list-content">
        {groups.map((group) => (
          <section key={group.id} className="sa-ws-group" aria-label={`Workspace ${group.title}`}>
            <button
              type="button"
              className="openui-agent-thread-list-group sa-ws-group-header"
              title={group.path}
              aria-expanded={!collapsed[group.id]}
              onClick={() => setCollapsed((c) => ({ ...c, [group.id]: !c[group.id] }))}
            >
              <span aria-hidden="true">{collapsed[group.id] ? "▸" : "▾"}</span>
              <FolderIcon size={12} aria-hidden="true" />
              <span className="sa-ws-group-title">{group.title}</span>
              <span className="sa-ws-group-count">{group.threads.length}</span>
            </button>
            {collapsed[group.id]
              ? null
              : group.threads.map((t) => <ThreadRow key={t.id} thread={t} workspaces={workspaces} />)}
          </section>
        ))}
      </div>
    </div>
  );
}
