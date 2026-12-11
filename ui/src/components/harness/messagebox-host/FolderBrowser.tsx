"use client";

// The occupant of the workspace picker's directory-flow hole: a folder
// browser over this machine (GET /api/fs/dirs). Picking a folder hands its
// absolute path to the picker (owner.onPicked), which adopts it as a
// workspace through POST /api/workspaces — one workspace per folder.

import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import type { DirectoryFlowOwnerProps } from "../workspace/src/client/contract/slots.ts";
import css from "./FolderBrowser.module.css";

interface Listing {
  path: string;
  parent: string | null;
  home: string;
  dirs: { name: string; path: string }[];
  truncated: boolean;
}

async function listFolder(path: string | null, hidden: boolean): Promise<Listing> {
  const params = new URLSearchParams();
  if (path) params.set("path", path);
  if (hidden) params.set("hidden", "1");
  const res = await fetch(`/api/fs/dirs?${params.toString()}`, { cache: "no-store" });
  const body = (await res.json().catch(() => ({}))) as Partial<Listing> & { ok?: boolean; error?: string };
  if (!res.ok || body.ok === false || typeof body.path !== "string") {
    throw new Error(body.error ?? `Could not list folders (HTTP ${res.status})`);
  }
  return body as Listing;
}

export function FolderBrowser({ owner }: { owner: DirectoryFlowOwnerProps }) {
  // Mounted only while the flow is open, so every opening starts fresh at home.
  if (!owner.open || typeof document === "undefined") return null;
  return <FolderBrowserDialog owner={owner} />;
}

function FolderBrowserDialog({ owner }: { owner: DirectoryFlowOwnerProps }) {
  const [listing, setListing] = useState<Listing | null>(null);
  const [typed, setTyped] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true); // the home listing loads on mount
  const [hidden, setHidden] = useState(false);
  const seq = useRef(0);

  const go = useCallback(async (path: string | null, showHidden = hidden) => {
    const mine = ++seq.current;
    setLoading(true);
    setError(null);
    try {
      const next = await listFolder(path, showHidden);
      if (mine !== seq.current) return;
      setListing(next);
      setTyped(next.path);
    } catch (err) {
      if (mine !== seq.current) return;
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      if (mine === seq.current) setLoading(false);
    }
  }, [hidden]);

  // Open at the home folder (state is only set once the listing answers).
  useEffect(() => {
    const mine = ++seq.current;
    listFolder(null, false).then(
      (next) => {
        if (mine !== seq.current) return;
        setListing(next);
        setTyped(next.path);
        setLoading(false);
      },
      (err: unknown) => {
        if (mine !== seq.current) return;
        setError(err instanceof Error ? err.message : String(err));
        setLoading(false);
      },
    );
    return () => {
      seq.current += 1; // drop a listing still in flight
    };
  }, []);

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape" && !owner.busy) {
      e.stopPropagation();
      owner.onCancel();
    }
  };

  const current = listing?.path ?? "";

  return createPortal(
    <div className={css.backdrop} onMouseDown={(e) => { if (e.target === e.currentTarget && !owner.busy) owner.onCancel(); }}>
      <div className={css.dialog} role="dialog" aria-modal="true" aria-labelledby="sa-folder-browser-title" onKeyDown={onKey}>
        <div className={css.header}>
          <h2 id="sa-folder-browser-title" className={css.title}>Add workspace</h2>
          <p className={css.hint}>Choose a folder. Each folder is its own workspace; chats you start in it work there.</p>
        </div>
        <div className={css.bar}>
          <button type="button" className={css.iconButton} disabled={!listing?.parent || loading} onClick={() => void go(listing?.parent ?? null)} title="Up one folder">↑ Up</button>
          <button type="button" className={css.iconButton} disabled={loading} onClick={() => void go(null)} title="Home folder">Home</button>
          <input
            className={css.pathInput}
            value={typed}
            spellCheck={false}
            aria-label="Folder path"
            placeholder="/path/to/folder or ~/folder"
            onChange={(e) => setTyped(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") void go(typed.trim() || null); }}
          />
          <button type="button" className={css.iconButton} disabled={loading || !typed.trim()} onClick={() => void go(typed.trim())}>Go</button>
        </div>
        <ul className={css.list} aria-label="Folders">
          {error ? <li className={css.error} role="alert">{error}</li> : null}
          {!error && loading && !listing ? <li className={css.status}>Loading…</li> : null}
          {!error && listing && listing.dirs.length === 0 ? <li className={css.status}>No sub-folders here. You can still use this folder.</li> : null}
          {listing?.dirs.map((dir) => (
            <li key={dir.path}>
              <button type="button" className={css.entry} onClick={() => void go(dir.path)} title={dir.path}>
                <span aria-hidden="true">📁</span>
                <span className={css.entryName}>{dir.name}</span>
              </button>
            </li>
          ))}
          {listing?.truncated ? <li className={css.status}>Showing the first 1000 folders.</li> : null}
        </ul>
        <div className={css.footer}>
          <label className={css.toggle}>
            <input type="checkbox" checked={hidden} onChange={(e) => { setHidden(e.target.checked); void go(current || null, e.target.checked); }} />
            Hidden folders
          </label>
          <span className={css.chosen} title={current}>{current}</span>
          <button type="button" className={css.button} disabled={owner.busy} onClick={owner.onCancel}>Cancel</button>
          <button type="button" className={css.primary} disabled={owner.busy || loading || !listing} onClick={() => owner.onPicked(current)}>
            {owner.busy ? "Adding…" : "Use this folder"}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
