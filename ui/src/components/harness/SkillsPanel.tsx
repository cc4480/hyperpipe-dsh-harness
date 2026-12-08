"use client";
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ArrowLeft, RefreshCw, Search, X } from "lucide-react";
import { EmptyState, ErrorState, LoadingRows, StatChip } from "./ui";

type EntryTool = { name: string; description: string };
type AppSummary = {
  name: string; upstream: string; domain: string; skill: string; wired: boolean;
  when_to_use: string; when_not?: string; entry_tools: EntryTool[]; toolCount: number; triggers: string[];
};
type Totals = { entries: number; unique: number; apps: number };
type ToolMatch = { id?: string; tool?: string; app?: string; domain?: string; description?: string };
type ToolsResponse = { matches?: unknown; totals?: Totals; apps?: AppSummary[]; error?: string };

const EMPTY: Totals = { entries: 0, unique: 0, apps: 0 };
const DETAIL_ID = "capability-detail";
const nameOf = (m: ToolMatch) => m.id ?? m.tool ?? "";

/** /api/tools returns either a live match array or a { matches } fallback object. */
function matchList(raw: unknown): ToolMatch[] {
  const obj = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const list = Array.isArray(raw) ? raw : Array.isArray(obj.matches) ? obj.matches : Array.isArray(obj.results) ? obj.results : [];
  return list.filter((m): m is ToolMatch => !!m && typeof m === "object");
}

const wrap: CSSProperties = { overflowWrap: "anywhere", wordBreak: "break-word", minWidth: 0 };
const muted: CSSProperties = { ...wrap, color: "var(--sa-muted)", fontSize: 12, lineHeight: 1.5 };
const microLabel: CSSProperties = {
  fontSize: 10, fontWeight: 650, letterSpacing: "0.06em", textTransform: "uppercase", color: "var(--sa-muted)",
};
const mono: CSSProperties = { fontFamily: "var(--font-mono), ui-monospace, monospace", fontSize: 11.5, ...wrap };

/** A card is a real button, but it lays its content out as a stacked block and never clips it. */
const cardStyle: CSSProperties = {
  display: "flex", flexDirection: "column", alignItems: "stretch", justifyContent: "flex-start",
  gap: 8, padding: "12px 14px", textAlign: "left", whiteSpace: "normal", fontWeight: 400,
  fontSize: 13, lineHeight: 1.45, height: "auto", maxHeight: "none", minHeight: 0,
  overflow: "visible", borderRadius: "var(--sa-radius-md)", flex: "0 0 auto",
};

const detailBox: CSSProperties = {
  display: "flex", flexDirection: "column", gap: 6, minWidth: 0, padding: "10px 12px",
  border: "1px solid var(--sa-line)", borderRadius: "var(--sa-radius-md)", background: "var(--sa-chip)",
};

function humanizeDomain(domain: string): string {
  const words = domain.replace(/[-_]+/g, " ").trim();
  return words ? words.charAt(0).toUpperCase() + words.slice(1) : "General";
}

function TriggerChips({ triggers, max }: { triggers: string[]; max?: number }) {
  if (triggers.length === 0) return <span style={muted}>No triggers listed.</span>;
  const shown = typeof max === "number" ? triggers.slice(0, max) : triggers;
  const rest = triggers.length - shown.length;
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 4, minWidth: 0 }}>
      {shown.map((t, i) => (
        <span key={`${t}-${i}`} className="sa-trigger-chip" style={{ maxWidth: "100%", ...wrap }}>{t}</span>
      ))}
      {rest > 0 ? (
        <span className="sa-trigger-chip" title={triggers.slice(shown.length).join(", ")} style={{ ...wrap }}>+{rest} more</span>
      ) : null}
    </div>
  );
}

function ToolChips({ tools, max }: { tools: EntryTool[]; max?: number }) {
  if (tools.length === 0) return <span style={muted}>No entry tools listed.</span>;
  const shown = typeof max === "number" ? tools.slice(0, max) : tools;
  const rest = tools.length - shown.length;
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 4, minWidth: 0 }}>
      {shown.map((t, i) => (
        <span key={`${t.name}-${i}`} className="sa-trigger-chip" title={t.description || undefined} style={{ maxWidth: "100%", ...wrap }}>
          <code style={mono}>{t.name}</code>
        </span>
      ))}
      {rest > 0 ? <span className="sa-trigger-chip" style={{ ...wrap }}>+{rest} more</span> : null}
    </div>
  );
}

function DetailSection({ title, count, children }: { title: string; count?: number; children: ReactNode }) {
  return (
    <section style={detailBox}>
      <h4 style={{ margin: 0, ...microLabel }}>
        {title}
        {typeof count === "number" ? <span style={{ fontWeight: 400, textTransform: "none", letterSpacing: 0 }}> · {count}</span> : null}
      </h4>
      {children}
    </section>
  );
}

function AppCard({ app, expanded, onOpen, cardRef }: {
  app: AppSummary;
  expanded: boolean;
  onOpen: () => void;
  cardRef: (el: HTMLButtonElement | null) => void;
}) {
  return (
    <button
      ref={cardRef}
      type="button"
      className="sa-btn sa-btn-ghost"
      onClick={onOpen}
      aria-expanded={expanded}
      aria-controls={DETAIL_ID}
      aria-label={`Open ${app.name} capability details`}
      style={expanded ? { ...cardStyle, borderColor: "var(--sa-accent-line)", boxShadow: "0 0 0 1px var(--sa-signal-dim)" } : cardStyle}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap", minWidth: 0 }}>
        <b style={{ fontSize: 13.5, fontWeight: 650, ...wrap }}>{app.name}</b>
        <span className="sa-pill sa-pill-muted" style={{ fontSize: 10.5, maxWidth: "100%" }}>{app.domain}</span>
        <span style={{ ...muted, fontSize: 11 }}>{app.toolCount} tools</span>
        {!app.wired ? <span className="sa-pill sa-pill-warn" style={{ fontSize: 10.5 }}>unwired</span> : null}
      </div>
      {app.when_to_use ? (
        <div style={{ ...wrap, fontSize: 12.5, lineHeight: 1.5, color: "var(--sa-text-soft)" }}>{app.when_to_use}</div>
      ) : null}
      {app.triggers.length > 0 ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 3, minWidth: 0 }}>
          <span style={microLabel}>Triggers</span>
          <TriggerChips triggers={app.triggers} max={3} />
        </div>
      ) : null}
      {app.entry_tools.length > 0 ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 3, minWidth: 0 }}>
          <span style={microLabel}>Entry tools</span>
          <ToolChips tools={app.entry_tools} max={3} />
        </div>
      ) : null}
      <span aria-hidden="true" style={{ ...muted, alignSelf: "flex-end", fontSize: 11 }}>Details →</span>
    </button>
  );
}

export default function SkillsPanel({ section }: { section?: string }) {
  const [apps, setApps] = useState<AppSummary[]>([]);
  const [totals, setTotals] = useState<Totals>(EMPTY);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reload, setReload] = useState(0);
  const [query, setQuery] = useState(section ?? "");
  const [selectedName, setSelectedName] = useState<string | null>(null);
  const [matches, setMatches] = useState<ToolMatch[]>([]);
  const [matchError, setMatchError] = useState<string | null>(null);
  const [matchLoading, setMatchLoading] = useState(false);
  const [matchReload, setMatchReload] = useState(0);

  const backRef = useRef<HTMLButtonElement | null>(null);
  const cardRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const returnFocusRef = useRef<string | null>(null);

  useEffect(() => {
    let live = true;
    setLoading(true);
    setError(null);
    (async () => {
      try {
        const res = await fetch("/api/tools", { cache: "no-store" });
        const data = (await res.json()) as ToolsResponse;
        if (!res.ok) throw new Error(data.error ?? `Request failed (${res.status})`);
        if (!live) return;
        setApps(data.apps ?? []);
        setTotals(data.totals ?? EMPTY);
      } catch (e) {
        if (live) setError(e instanceof Error ? e.message : String(e));
      } finally {
        if (live) setLoading(false);
      }
    })();
    return () => { live = false; };
  }, [reload]);

  useEffect(() => {
    if (!selectedName) return;
    let live = true;
    setMatches([]);
    setMatchError(null);
    setMatchLoading(true);
    (async () => {
      try {
        const res = await fetch(`/api/tools?q=${encodeURIComponent(selectedName)}&limit=12`, { cache: "no-store" });
        const data = (await res.json()) as ToolsResponse;
        if (!res.ok) throw new Error(data.error ?? `Request failed (${res.status})`);
        if (live) setMatches(matchList(data.matches));
      } catch (e) {
        if (live) setMatchError(e instanceof Error ? e.message : String(e));
      } finally {
        if (live) setMatchLoading(false);
      }
    })();
    return () => { live = false; };
  }, [selectedName, matchReload]);

  // Move focus into the detail view and return it to the card that opened it.
  useEffect(() => {
    if (selectedName) {
      backRef.current?.focus();
    } else if (returnFocusRef.current) {
      const name = returnFocusRef.current;
      returnFocusRef.current = null;
      cardRefs.current[name]?.focus();
    }
  }, [selectedName]);

  const q = query.trim().toLowerCase();
  const filtered = useMemo(
    () => apps.filter((a) => !q || [a.name, a.domain, a.upstream, a.skill, a.when_to_use,
      ...a.triggers, ...a.entry_tools.map((t) => `${t.name} ${t.description}`)].join(" ").toLowerCase().includes(q)),
    [apps, q],
  );
  const groups = useMemo(() => {
    const byDomain = new Map<string, AppSummary[]>();
    for (const app of filtered) {
      const domain = app.domain || "general";
      const list = byDomain.get(domain);
      if (list) list.push(app);
      else byDomain.set(domain, [app]);
    }
    return [...byDomain.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([domain, list]) => ({ domain, apps: [...list].sort((a, b) => a.name.localeCompare(b.name)) }));
  }, [filtered]);
  const selected = apps.find((a) => a.name === selectedName) ?? null;

  const openDetail = (name: string) => {
    if (name === selectedName) {
      returnFocusRef.current = null;
      setSelectedName(null);
      return;
    }
    returnFocusRef.current = name;
    setSelectedName(name);
  };
  const closeDetail = () => setSelectedName(null);
  const changeQuery = (value: string) => {
    setQuery(value);
    if (selectedName) {
      // Do not yank focus back to a card while the user is typing in search.
      returnFocusRef.current = null;
      setSelectedName(null);
    }
  };

  return (
    <div
      className="sa-hpanel-body"
      aria-busy={loading}
      style={{
        width: "100%", maxWidth: 960, minWidth: 0, gap: 14,
        // The host scrolls this body (.sa-hpanel-scroll); never clip it here and
        // leave room below the last card for the panel's bottom fade/safe area.
        overflow: "visible", maxHeight: "none",
        paddingBottom: "max(32px, env(safe-area-inset-bottom, 0px))",
      }}
    >
      <header style={{ display: "flex", flexDirection: "column", gap: 8, flex: "0 0 auto" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap", flex: "1 1 auto", minWidth: 0 }}>
            <StatChip label="apps" value={totals.apps} tone="signal" />
            <StatChip label="tools" value={totals.entries} />
            <StatChip label="unique" value={totals.unique} />
          </div>
          <button
            type="button"
            className="sa-btn sa-btn-ghost"
            onClick={() => setReload((n) => n + 1)}
            disabled={loading}
            aria-label="Refresh capabilities"
            title="Refresh capabilities"
            style={{ padding: 6, lineHeight: 0, flex: "none" }}
          >
            <RefreshCw size={14} aria-hidden="true" />
          </button>
        </div>
        <p style={{ margin: 0, ...muted, fontSize: 12.5 }}>
          A capability is one app&apos;s skill set: what it does, when to use it, the phrases that trigger it, and the tools it exposes.
        </p>
      </header>

      <div role="search" style={{ display: "flex", flexDirection: "column", gap: 6, flex: "0 0 auto" }}>
        <label htmlFor="capability-search" style={microLabel}>Search capabilities</label>
        <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
          <Search size={14} aria-hidden="true" style={{ color: "var(--sa-muted)", flex: "none" }} />
          <input
            id="capability-search"
            className="sa-input"
            type="search"
            value={query}
            onChange={(e) => changeQuery(e.target.value)}
            placeholder="Filter by app, domain, trigger or tool…"
            aria-describedby="capability-search-count"
            style={{ flex: "1 1 auto", minWidth: 0 }}
          />
          {query ? (
            <button
              type="button"
              className="sa-btn sa-btn-ghost"
              onClick={() => changeQuery("")}
              aria-label="Clear capability filter"
              title="Clear filter"
              style={{ padding: 5, lineHeight: 0, flex: "none" }}
            >
              <X size={13} aria-hidden="true" />
            </button>
          ) : null}
        </div>
        <div id="capability-search-count" aria-live="polite" style={{ ...muted, fontSize: 11.5 }}>
          {loading ? "Loading capabilities…" : `${filtered.length} of ${apps.length} capabilities`}
        </div>
      </div>

      {loading ? <LoadingRows rows={4} label="Loading capabilities…" /> : null}

      {!loading && error ? (
        <ErrorState
          message={<><strong style={{ fontWeight: 650 }}>Could not load capabilities.</strong><div style={{ marginTop: 2 }}>{error}</div></>}
          retry={() => setReload((n) => n + 1)}
          retryLabel="Retry"
        />
      ) : null}

      {!loading && !error && apps.length === 0 ? (
        <EmptyState
          icon={<Search size={15} aria-hidden="true" />}
          title="No capabilities available"
          hint="GET /api/tools returned no capability apps for this workspace."
          action={<button type="button" className="sa-btn sa-btn-ghost" onClick={() => setReload((n) => n + 1)}>Refresh</button>}
        />
      ) : null}

      {!loading && !error && apps.length > 0 && filtered.length === 0 ? (
        <EmptyState
          icon={<Search size={15} aria-hidden="true" />}
          title={<>No capabilities match “{query.trim()}”</>}
          hint="Try an app name, a domain, a trigger phrase, or a tool name."
          action={<button type="button" className="sa-btn sa-btn-ghost" onClick={() => changeQuery("")}>Clear filter</button>}
        />
      ) : null}

      {selected ? (
        <section
          id={DETAIL_ID}
          role="region"
          aria-labelledby="capability-detail-title"
          style={{ display: "flex", flexDirection: "column", gap: 12, minWidth: 0, flex: "0 0 auto" }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", minWidth: 0 }}>
            <button
              ref={backRef}
              type="button"
              className="sa-btn sa-btn-ghost"
              onClick={closeDetail}
              aria-label="Back to all capabilities"
              style={{ padding: "5px 9px", flex: "none" }}
            >
              <ArrowLeft size={13} aria-hidden="true" /> Back
            </button>
            <h3 id="capability-detail-title" style={{ margin: 0, fontSize: 15, fontWeight: 650, ...wrap }}>{selected.name}</h3>
            <span className="sa-pill sa-pill-muted" style={{ maxWidth: "100%" }}>{selected.domain}</span>
            <span className="sa-pill sa-pill-muted">{selected.toolCount} tools</span>
            {!selected.wired ? <span className="sa-pill sa-pill-warn">unwired</span> : null}
          </div>

          <div style={{ ...muted, display: "flex", gap: 6, flexWrap: "wrap" }}>
            <span>upstream <code style={mono}>{selected.upstream}</code></span>
            <span aria-hidden="true">·</span>
            <span>skill <code style={mono}>{selected.skill}</code></span>
          </div>

          {selected.when_to_use ? (
            <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.55, color: "var(--sa-text-soft)", ...wrap }}>{selected.when_to_use}</p>
          ) : null}
          {selected.when_not ? (
            <p style={{ margin: 0, ...muted }}><b>Not for:</b> {selected.when_not}</p>
          ) : null}

          <DetailSection title="Triggers" count={selected.triggers.length}>
            <TriggerChips triggers={selected.triggers} />
          </DetailSection>

          <DetailSection title="Entry tools" count={selected.entry_tools.length}>
            {selected.entry_tools.length === 0 ? (
              <span style={muted}>None listed.</span>
            ) : (
              <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 8 }}>
                {selected.entry_tools.map((t) => (
                  <li key={t.name} style={{ minWidth: 0, ...wrap }}>
                    <code style={mono}>{t.name}</code>
                    {t.description ? <div style={{ ...muted, marginTop: 2 }}>{t.description}</div> : null}
                  </li>
                ))}
              </ul>
            )}
          </DetailSection>

          <DetailSection title="Matching tools" count={matches.length}>
            <div style={{ ...muted, marginBottom: 2 }}>
              GET /api/tools?q=<code style={mono}>{selected.name}</code>
            </div>
            {matchLoading ? <LoadingRows rows={3} label="Loading matching tools…" /> : null}
            {!matchLoading && matchError ? (
              <ErrorState
                message={matchError}
                retry={() => setMatchReload((n) => n + 1)}
                retryLabel="Retry"
              />
            ) : null}
            {!matchLoading && !matchError && matches.length === 0 ? <span style={muted}>No matches returned.</span> : null}
            {!matchLoading && !matchError && matches.length > 0 ? (
              <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 8 }}>
                {matches.map((m, i) => (
                  <li key={`${nameOf(m) || "match"}-${i}`} style={{ minWidth: 0, ...wrap }}>
                    <code style={mono}>{nameOf(m) || "(unnamed tool)"}</code>
                    {m.description ? <div style={{ ...muted, marginTop: 2 }}>{m.description}</div> : null}
                  </li>
                ))}
              </ul>
            ) : null}
          </DetailSection>

          <p style={{ margin: 0, ...muted, paddingTop: 8, borderTop: "1px solid var(--sa-line)" }}>
            Read-only: GET /api/tools returns app summaries and tool matches, not skill playbook text.
            The playbook for <code style={mono}>{selected.skill}</code> stays server-side (getCapabilitySkill), so the summary and tools above are all this panel can show.
          </p>
        </section>
      ) : null}

      {!loading && !error && filtered.length > 0 ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 18, minWidth: 0, flex: "0 0 auto" }}>
          {groups.map((group) => {
            const groupId = `cap-group-${group.domain.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}`;
            return (
              <section key={group.domain} aria-labelledby={groupId} style={{ display: "flex", flexDirection: "column", gap: 8, minWidth: 0 }}>
                <h3
                  id={groupId}
                  style={{
                    position: "sticky", top: 0, zIndex: 2, margin: 0,
                    display: "flex", alignItems: "baseline", gap: 8, flexWrap: "wrap",
                    padding: "8px 2px 6px", borderBottom: "1px solid var(--sa-line)",
                    background: "var(--sa-panel-bg)", backdropFilter: "blur(8px)", WebkitBackdropFilter: "blur(8px)",
                    fontSize: 11.5, fontWeight: 650, letterSpacing: "0.06em", textTransform: "uppercase", color: "var(--sa-text)",
                  }}
                >
                  <span style={wrap}>{humanizeDomain(group.domain)}</span>
                  <span style={{ fontSize: 10.5, fontWeight: 400, letterSpacing: 0, textTransform: "none", color: "var(--sa-muted)" }}>
                    {group.apps.length} {group.apps.length === 1 ? "app" : "apps"}
                  </span>
                </h3>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 290px), 1fr))",
                    gap: 10,
                    alignItems: "stretch",
                    minWidth: 0,
                  }}
                >
                  {group.apps.map((app) => (
                    <AppCard
                      key={app.name}
                      app={app}
                      expanded={selectedName === app.name}
                      onOpen={() => openDetail(app.name)}
                      cardRef={(el) => { cardRefs.current[app.name] = el; }}
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
