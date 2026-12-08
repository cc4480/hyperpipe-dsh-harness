"use client";
/**
 * Files tab, mirroring the harness' workspace file navigator: a directory tree
 * rooted at the session workspace, search with its settings, and an inline text
 * preview for a picked file. All actions are read-only.
 */
import { ChevronDown, ChevronRight, File, FileText, Folder, FolderOpen, Loader2, RefreshCw, Search, Settings2, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { harness } from "@/components/harness/useHarness";
import { useStudioSessionId } from "@/components/harness/useStudioSession";
import { RpcFailure, fmtBytes, type RpcError } from "./tabKit";

type Kind = "file" | "directory" | "other";
type Entry = { name: string; type: Kind; size?: number };
type Listing = { path: string; entries: Entry[]; truncated: boolean };
type FileStat = { absolutePath: string; version: string; bytes?: number };
type FileText = FileStat & { offset: number; text: string; lines: number; eof: boolean };
type SearchResult = { matches: { path: string; type: Kind }[]; truncated: boolean; incomplete: boolean };
type DirState = { entries?: Entry[]; loading?: boolean; error?: RpcError; truncated?: boolean };
type Opened = { path: string; loading: boolean; error?: RpcError; stat?: FileStat; text?: FileText };

const join = (dir: string, name: string) => (dir ? `${dir}/${name}` : name);
const depth = (path: string) => (path ? path.split("/").length : 0);
const parent = (p: string) => p.split("/").slice(0, -1).join("/");

/** Map a workspace-files failure onto the harness' own navigator copy. */
function treeFailure(error: RpcError): string {
  const message = error.message;
  if (/not found|ENOENT/i.test(message)) return "That directory is gone. It may have been moved or deleted.";
  if (/outside/i.test(message)) return "That directory is outside the workspace, so the sidebar will not read it.";
  if (/not.{0,6}directory/i.test(message)) return "That is not a directory.";
  return `Read failed: ${message}`;
}

export default function FilesTab() {
  const { sessionId, loading: sessionLoading, error: sessionError } = useStudioSessionId();
  const [workspace, setWorkspace] = useState<string>("");
  const [dirs, setDirs] = useState<Record<string, DirState>>({});
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set([""]));
  const [opened, setOpened] = useState<Opened | null>(null);
  const [wrap, setWrap] = useState(true);

  const [searchOpen, setSearchOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [includeHidden, setIncludeHidden] = useState(false);
  const [respectGitignore, setRespectGitignore] = useState(true);
  const [excluded, setExcluded] = useState<string[]>([]);
  const [excludeDraft, setExcludeDraft] = useState("");
  const [found, setFound] = useState<SearchResult | null>(null);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState<RpcError | null>(null);
  const [reload, setReload] = useState(0);

  // The absolute workspace path heads the tree, like the harness page's path label.
  useEffect(() => {
    if (!sessionId) { setWorkspace(""); return; }
    let live = true;
    void harness<{ values?: { workingDirectory?: string } }>("session/projections", { request: { sessionId } }).then((r) => {
      if (live && r.ok) setWorkspace(r.value?.values?.workingDirectory ?? "");
    });
    return () => { live = false; };
  }, [sessionId, reload]);

  const loadDir = useCallback(async (path: string) => {
    if (!sessionId) return;
    setDirs((prev) => ({ ...prev, [path]: { ...prev[path], loading: true, error: undefined } }));
    const r = await harness<Listing>("workspaceFiles/list", { workspaceFileScopeId: sessionId, path: path || "." });
    setDirs((prev) => ({
      ...prev,
      [path]: r.ok
        ? { entries: r.value.entries ?? [], truncated: r.value.truncated }
        : { error: r.error },
    }));
  }, [sessionId]);

  // Root listing (and every expanded directory) after a reload or session change.
  useEffect(() => {
    if (!sessionId) { setDirs({}); setOpened(null); return; }
    setExpanded(new Set([""]));
    setDirs({});
    setOpened(null);
    void loadDir("");
  }, [sessionId, reload, loadDir]);

  useEffect(() => {
    if (!sessionId) return;
    for (const path of expanded) if (path !== "" && dirs[path] === undefined) void loadDir(path);
  }, [expanded, dirs, loadDir, sessionId]);

  /** Open the tree at a search-hit directory: expand every ancestor, leave search. */
  const revealDir = (path: string) => {
    const parts = path.split("/");
    setExpanded((prev) => {
      const next = new Set(prev);
      for (let i = 1; i <= parts.length; i++) next.add(parts.slice(0, i).join("/"));
      return next;
    });
    setSearchOpen(false);
    setFound(null);
  };

  const toggleDir = (path: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(path)) {
        next.delete(path);
        for (const other of [...next]) if (other.startsWith(path + "/")) next.delete(other);
      } else next.add(path);
      return next;
    });
  };

  const open = async (path: string) => {
    if (!sessionId) return;
    setOpened({ path, loading: true });
    const st = await harness<FileStat>("workspaceFiles/stat", { workspaceFileScopeId: sessionId, path });
    const rd = await harness<FileText>("workspaceFiles/read", { workspaceFileScopeId: sessionId, path, range: { limit: 400 } });
    setOpened({
      path,
      loading: false,
      stat: st.ok ? st.value : undefined,
      text: rd.ok ? rd.value : undefined,
      error: !st.ok ? st.error : !rd.ok ? rd.error : undefined,
    });
  };

  const search = async (e: FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (!sessionId || !q || searchLoading) return;
    setSearchLoading(true);
    setSearchError(null);
    const r = await harness<SearchResult>("workspaceFiles/search", {
      workspaceFileScopeId: sessionId,
      request: { query: q, excludedPaths: excluded, includeHidden, respectGitignore },
    });
    setSearchLoading(false);
    if (r.ok) setFound(r.value);
    else { setFound(null); setSearchError(r.error); }
  };

  const clearSearch = () => { setFound(null); setQuery(""); setSearchError(null); };
  const addExclusion = () => {
    const value = excludeDraft.trim().replace(/^\.?\/+/, "").replace(/\/+$/, "");
    if (!value || excluded.includes(value) || value.includes("\0") || value.split("/").some((s) => s === "." || s === "..")) return;
    setExcluded((prev) => [...prev, value]);
    setExcludeDraft("");
  };

  const renderTree = (path: string): React.ReactNode => {
    const state = dirs[path];
    const entries = state?.entries ?? [];
    return (
      <div key={path || "root"} style={{ display: "flex", flexDirection: "column" }}>
        {state?.loading && <div className="sa-hmuted" style={{ fontSize: 11, paddingLeft: 8 + depth(path) * 12 }}>Reading…</div>}
        {state?.error && <div style={{ color: "#f87171", fontSize: 11, paddingLeft: 8 + depth(path) * 12 }}>{treeFailure(state.error)}</div>}
        {state !== undefined && !state.loading && !state.error && entries.length === 0 && (
          <div className="sa-hmuted" style={{ fontSize: 11, paddingLeft: 8 + depth(path) * 12 }}>Empty directory</div>
        )}
        {entries.map((entry) => {
          const child = join(path, entry.name);
          const isDir = entry.type === "directory";
          const isOpen = isDir && expanded.has(child);
          return (
            <div key={child} style={{ display: "flex", flexDirection: "column" }}>
              <button
                type="button"
                className="sa-hrow"
                title={entry.type === "other" ? "Not a file or a directory, so it cannot be opened." : child}
                disabled={entry.type === "other"}
                onClick={() => (isDir ? toggleDir(child) : entry.type === "file" ? void open(child) : undefined)}
                style={{ display: "flex", alignItems: "center", gap: 5, background: opened?.path === child ? "rgba(128,128,128,.10)" : "none", border: 0, color: "inherit", cursor: entry.type === "other" ? "default" : "pointer", padding: "2px 2px", paddingLeft: 2 + depth(path) * 12, textAlign: "left", fontSize: 12.5, width: "100%" }}
              >
                {isDir ? (isOpen ? <ChevronDown size={11} /> : <ChevronRight size={11} />) : <span style={{ width: 11 }} />}
                {isDir ? (isOpen ? <FolderOpen size={13} /> : <Folder size={13} />) : entry.type === "file" ? <File size={13} /> : <FileText size={13} />}
                <span style={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{entry.name}</span>
                {entry.size !== undefined && <span className="sa-hmuted" style={{ fontSize: 10.5 }}>{fmtBytes(entry.size)}</span>}
              </button>
              {isDir && isOpen && renderTree(child)}
            </div>
          );
        })}
        {state?.truncated && <div className="sa-hmuted" style={{ fontSize: 11, paddingLeft: 8 + depth(path) * 12 }}>Too many entries, showing only some of them.</div>}
      </div>
    );
  };

  const results = useMemo(() => found === null ? [] : found.matches, [found]);

  return (
    <div className="sa-hpanel-body">
      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <span className="sa-hmuted" title={workspace} style={{ flex: 1, minWidth: 0, fontSize: 11, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", direction: "rtl", textAlign: "left" }}>
          {workspace || "Workspace"}
        </span>
        <button className="sa-btn sa-btn-ghost" title="Reload" disabled={!sessionId} onClick={() => setReload((n) => n + 1)}><RefreshCw size={13} /></button>
        <button className="sa-btn sa-btn-ghost" title="Search files" aria-expanded={searchOpen} onClick={() => { if (searchOpen) clearSearch(); setSearchOpen((v) => !v); }}>
          <Search size={13} />
        </button>
      </div>

      {searchOpen && (
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <form onSubmit={search} style={{ display: "flex", gap: 4 }}>
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search files" aria-label="Search files" style={{ flex: 1, minWidth: 0, fontSize: 12 }} />
            <button className="sa-btn sa-btn-ghost" type="submit" title="Search" disabled={searchLoading || !query.trim()}>
              {searchLoading ? <Loader2 size={13} className="animate-spin" /> : <Search size={13} />}
            </button>
            <button className="sa-btn sa-btn-ghost" type="button" title="Search settings" aria-expanded={settingsOpen} onClick={() => setSettingsOpen((v) => !v)}><Settings2 size={13} /></button>
            {(found || query) && <button className="sa-btn sa-btn-ghost" type="button" title="Clear search" onClick={clearSearch}><X size={13} /></button>}
          </form>
          {settingsOpen && (
            <div style={{ border: "1px solid var(--sa-line)", borderRadius: 6, padding: 6, display: "flex", flexDirection: "column", gap: 4, fontSize: 11 }}>
              <div className="sa-hmuted">Excluded files and directories · affects search only</div>
              <label style={{ display: "flex", gap: 6, alignItems: "center" }}>
                <input type="checkbox" checked={includeHidden} onChange={(e) => setIncludeHidden(e.target.checked)} /> Show hidden entries
              </label>
              <label style={{ display: "flex", gap: 6, alignItems: "center" }}>
                <input type="checkbox" checked={respectGitignore} onChange={(e) => setRespectGitignore(e.target.checked)} /> Respect ignore files (.gitignore etc.)
              </label>
              <div style={{ display: "flex", gap: 4 }}>
                <input value={excludeDraft} onChange={(e) => setExcludeDraft(e.target.value)} placeholder="Add file or directory" onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addExclusion(); } }} style={{ flex: 1, minWidth: 0, fontSize: 11 }} />
                <button className="sa-btn sa-btn-ghost" type="button" disabled={!excludeDraft.trim()} onClick={addExclusion}>Add</button>
              </div>
              {excluded.map((path) => (
                <div key={path} style={{ display: "flex", alignItems: "center", gap: 4 }}>
                  <span style={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{path}</span>
                  <button className="sa-btn sa-btn-ghost" type="button" title={`Remove ${path}`} onClick={() => setExcluded((prev) => prev.filter((p) => p !== path))}><X size={11} /></button>
                </div>
              ))}
              {(excluded.length > 0 || includeHidden || !respectGitignore) && (
                <button className="sa-btn sa-btn-ghost" type="button" onClick={() => { setExcluded([]); setIncludeHidden(false); setRespectGitignore(true); }}>Restore defaults</button>
              )}
            </div>
          )}
          {searchError && <RpcFailure error={searchError} />}
          {found && !searchLoading && (
            <div style={{ display: "flex", flexDirection: "column", maxHeight: 260, overflow: "auto" }}>
              <div className="sa-hmuted" style={{ fontSize: 11 }}>Results: {results.length}</div>
              {results.length === 0 && <div className="sa-hmuted" style={{ fontSize: 11 }}>No matches</div>}
              {results.map((m) => (
                <button key={m.path} type="button" title={m.path} onClick={() => m.type === "directory" ? revealDir(m.path) : void open(m.path)}
                  style={{ display: "flex", alignItems: "center", gap: 5, background: "none", border: 0, color: "inherit", cursor: "pointer", padding: "2px 2px", textAlign: "left", fontSize: 12 }}>
                  {m.type === "directory" ? <Folder size={13} /> : <File size={13} />}
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{m.path}</span>
                </button>
              ))}
              {found.truncated && <div className="sa-hmuted" style={{ fontSize: 11 }}>Showing only the first results. Narrow the search to see the rest.</div>}
              {found.incomplete && <div className="sa-hmuted" style={{ fontSize: 11 }}>The search passed its file limit, or some directories could not be read, so results may be incomplete.</div>}
            </div>
          )}
        </div>
      )}

      {sessionLoading && <div className="sa-hmuted">Resolving session…</div>}
      {sessionError && <div style={{ color: "#f87171", fontSize: 12 }}>{sessionError}</div>}
      {!sessionLoading && !sessionError && !sessionId && <div className="sa-hmuted">No session selected.</div>}

      {sessionId && !searchOpen && <div style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>{renderTree("")}</div>}
      {sessionId && searchOpen && found === null && <div className="sa-hmuted" style={{ fontSize: 11 }}>Search the workspace, or close search to browse the tree.</div>}

      {opened && (
        <div style={{ display: "flex", flexDirection: "column", gap: 4, borderTop: "1px solid var(--sa-line)", paddingTop: 6 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <FileText size={13} />
            <b style={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={opened.stat?.absolutePath ?? opened.path}>{opened.path.split("/").pop()}</b>
            {opened.stat?.bytes !== undefined && <span className="sa-hmuted" style={{ fontSize: 10.5 }}>{fmtBytes(opened.stat.bytes)}</span>}
            <button className="sa-btn sa-btn-ghost" title={wrap ? "Turn off line wrap" : "Turn on line wrap"} aria-pressed={wrap} onClick={() => setWrap((v) => !v)} style={{ fontSize: 10.5 }}>Wrap</button>
            <button className="sa-btn sa-btn-ghost" title="Close preview" onClick={() => setOpened(null)}><X size={13} /></button>
          </div>
          <div className="sa-hmuted" style={{ fontSize: 10.5, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={opened.stat?.absolutePath ?? opened.path}>{opened.stat?.absolutePath ?? (parent(opened.path) || "/")}</div>
          {opened.loading && <div className="sa-hmuted">Reading…</div>}
          {opened.error && <RpcFailure error={opened.error} />}
          {opened.text && (
            <>
              <pre style={{ margin: 0, maxHeight: 340, overflow: "auto", whiteSpace: wrap ? "pre-wrap" : "pre", wordBreak: wrap ? "break-word" : "normal", fontSize: 12, background: "rgba(128,128,128,.08)", padding: 8, borderRadius: 6 }}>
                {opened.text.text || "(empty file)"}
              </pre>
              {!opened.text.eof && (
                <div className="sa-hmuted" style={{ fontSize: 11 }}>
                  Truncated: showing lines {opened.text.offset}–{opened.text.offset + opened.text.lines - 1}
                  {opened.text.bytes !== undefined ? ` of ${fmtBytes(opened.text.bytes)}` : ""}.
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
