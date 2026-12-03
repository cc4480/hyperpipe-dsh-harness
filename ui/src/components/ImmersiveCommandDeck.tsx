"use client";

import {
  Activity,
  Bot,
  CheckCircle2,
  Cpu,
  Play,
  Plus,
  Search,
  Shield,
  ShieldAlert,
  Sparkles,
  Terminal,
  Zap,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";

interface AppSummary {
  name: string;
  domain: string;
  toolCount: number;
  when_to_use: string;
  entry_tools: Array<{ name: string; description: string }>;
  triggers: string[];
}

interface ToolMatch {
  id: string;
  app?: string;
  domain?: string;
  description?: string;
}

interface AutonomySnapshot {
  mode: "observe" | "armed";
  max_in_flight: number;
  interval_s: number;
  queue: {
    total: number;
    pending: number;
    submitted?: number;
    in_flight?: number;
    unverified: number;
    done?: number;
    failed: number;
  };
  loop: { running: boolean; ticks: number };
  bridge: { configured: boolean; paused?: boolean; tickets?: number; error?: string };
}

export function ImmersiveCommandDeck({
  onAskAgent,
}: {
  onAskAgent: (prompt: string) => void;
}) {
  const [apps, setApps] = useState<AppSummary[]>([]);
  const [totals, setTotals] = useState({ entries: 650, unique: 531, apps: 16 });
  const [query, setQuery] = useState("");
  const [matches, setMatches] = useState<ToolMatch[]>([]);
  const [autonomy, setAutonomy] = useState<AutonomySnapshot | null>(null);
  const [goalTitle, setGoalTitle] = useState("");
  const [goalText, setGoalText] = useState("");
  const [code, setCode] = useState(
    "return await codemode.call('autonomy-anything.autonomy_status', {});",
  );
  const [execResult, setExecResult] = useState<{
    ok: boolean;
    durationMs?: number;
    output: string;
  } | null>(null);
  const [busy, setBusy] = useState(false);

  const loadAll = useCallback(async (q = "") => {
    try {
      const [toolsRes, autoRes] = await Promise.all([
        fetch(`/api/tools?q=${encodeURIComponent(q)}&limit=18`),
        fetch("/api/autonomy"),
      ]);
      if (toolsRes.ok) {
        const td = (await toolsRes.json()) as {
          apps?: AppSummary[];
          totals?: { entries: number; unique: number; apps: number };
          matches?: { matches?: ToolMatch[] } | ToolMatch[];
        };
        if (td.apps) setApps(td.apps);
        if (td.totals) setTotals(td.totals);
        const list = Array.isArray(td.matches)
          ? td.matches
          : Array.isArray(td.matches?.matches)
            ? td.matches.matches
            : [];
        setMatches(list);
      }
      if (autoRes.ok) {
        const ad = (await autoRes.json()) as { snapshot?: AutonomySnapshot };
        if (ad.snapshot) setAutonomy(ad.snapshot);
      }
    } catch {
      // ignore transient network errors
    }
  }, []);

  useEffect(() => {
    void loadAll("");
  }, [loadAll]);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    await loadAll(query);
  }

  async function autonomyAction(body: Record<string, unknown>) {
    setBusy(true);
    try {
      const res = await fetch("/api/autonomy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = (await res.json()) as { snapshot?: AutonomySnapshot };
      if (data.snapshot) setAutonomy(data.snapshot);
    } finally {
      setBusy(false);
    }
  }

  async function handleAddGoal(e: React.FormEvent) {
    e.preventDefault();
    if (!goalText.trim()) return;
    await autonomyAction({
      type: "add_goal",
      title: goalTitle.trim() || undefined,
      text: goalText.trim(),
    });
    setGoalTitle("");
    setGoalText("");
  }

  async function handleExecute() {
    setBusy(true);
    try {
      const res = await fetch("/api/tools", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        durationMs?: number;
        result?: unknown;
        error?: string;
      };
      setExecResult({
        ok: data.ok,
        durationMs: data.durationMs,
        output: data.ok
          ? JSON.stringify(data.result, null, 2)
          : data.error || "Execution failed",
      });
    } finally {
      setBusy(false);
    }
  }

  const armed = autonomy?.mode === "armed";

  return (
    <div className="sa-deck">
      <div className="sa-deck-hero">
        <div>
          <div className="sa-eyebrow">OPENUI + SUPER-ANYTHING COMMAND DECK</div>
          <h1 className="sa-deck-title">
            One call. <span className="sa-text-signal">Every capability.</span>
          </h1>
          <p className="sa-deck-sub">
            Zero-login interactive workspace for {totals.apps} apps, {totals.entries} tools,
            Autonomy-Anything goal queue, and live code-mode execution.
          </p>
        </div>
        <div className="sa-hero-stats">
          <div className="sa-stat-box">
            <b>{totals.apps}</b>
            <span>Apps</span>
          </div>
          <div className="sa-stat-box">
            <b>{totals.entries}</b>
            <span>Tools</span>
          </div>
          <div className="sa-stat-box">
            <b>{autonomy?.queue.pending ?? 0}</b>
            <span>Queued</span>
          </div>
        </div>
      </div>

      <div className="sa-deck-grid">
        {/* Autonomy & Superagent Gate */}
        <section className="sa-card sa-glass">
          <div className="sa-card-head">
            <div className="sa-card-title-row">
              <span className={`sa-icon-box ${armed ? "sa-icon-armed" : ""}`}>
                {armed ? <ShieldAlert size={16} /> : <Shield size={16} />}
              </span>
              <div>
                <div className="sa-card-title">Autonomy & Superagent Gate</div>
                <div className="sa-card-sub">
                  {armed ? "ARMED — submits enabled" : "OBSERVE — safe dry-run mode"}
                </div>
              </div>
            </div>
            <span className={`sa-pill ${armed ? "sa-pill-warn" : "sa-pill-signal"}`}>
              {autonomy?.mode?.toUpperCase() ?? "OBSERVE"}
            </span>
          </div>

          <div className="sa-stats-grid">
            <div className="sa-stat-box">
              <b>{autonomy?.queue.pending ?? 0}</b>
              <span>Pending</span>
            </div>
            <div className="sa-stat-box">
              <b>{autonomy?.queue.submitted ?? autonomy?.queue.in_flight ?? 0}</b>
              <span>Submitted</span>
            </div>
            <div className="sa-stat-box">
              <b>{autonomy?.queue.unverified ?? 0}</b>
              <span>Unverified</span>
            </div>
            <div className="sa-stat-box">
              <b>{autonomy?.loop.ticks ?? 0}</b>
              <span>Ticks</span>
            </div>
          </div>

          <form onSubmit={handleAddGoal} className="sa-goal-form">
            <input
              className="sa-input"
              placeholder="Goal title (optional)"
              value={goalTitle}
              onChange={(e) => setGoalTitle(e.target.value)}
            />
            <div className="sa-input-row">
              <input
                className="sa-input"
                placeholder="Queue a new autonomy goal..."
                value={goalText}
                onChange={(e) => setGoalText(e.target.value)}
              />
              <button type="submit" className="sa-btn sa-btn-primary" disabled={busy}>
                <Plus size={14} /> Add
              </button>
            </div>
          </form>

          <div className="sa-card-actions">
            <button
              type="button"
              className={`sa-btn ${armed ? "sa-btn-ghost" : "sa-btn-primary"}`}
              disabled={busy}
              onClick={() =>
                autonomyAction({ type: "set_mode", mode: armed ? "observe" : "armed" })
              }
            >
              {armed ? "Switch to Observe" : "Arm Gate"}
            </button>
            <button
              type="button"
              className="sa-btn sa-btn-ghost"
              disabled={busy}
              onClick={() => autonomyAction({ type: "tick" })}
            >
              <Zap size={13} /> Tick Loop
            </button>
            <button
              type="button"
              className="sa-btn sa-btn-ghost"
              onClick={() =>
                onAskAgent(
                  "Inspect autonomy_status and render an AutonomyStatusPanel with recommendations.",
                )
              }
            >
              <Bot size={13} /> Open in AI Chat
            </button>
          </div>
        </section>

        {/* Live Code-Mode Runner */}
        <section className="sa-card sa-glass">
          <div className="sa-card-head">
            <div className="sa-card-title-row">
              <span className="sa-icon-box">
                <Terminal size={16} />
              </span>
              <div>
                <div className="sa-card-title">Live Code-Mode Runner</div>
                <div className="sa-card-sub">
                  Execute async JS against <code>codemode.call(...)</code>
                </div>
              </div>
            </div>
            <button
              type="button"
              className="sa-btn sa-btn-primary"
              disabled={busy}
              onClick={() => void handleExecute()}
            >
              <Play size={13} /> Run
            </button>
          </div>

          <textarea
            className="sa-code-editor"
            rows={4}
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />

          {execResult && (
            <div className="sa-code-block-wrap">
              <div className="sa-meta-row">
                <span className={`sa-pill ${execResult.ok ? "sa-pill-ok" : "sa-pill-danger"}`}>
                  <CheckCircle2 size={11} /> {execResult.ok ? "success" : "error"}
                </span>
                {typeof execResult.durationMs === "number" && (
                  <span className="sa-mono-label">{execResult.durationMs}ms</span>
                )}
              </div>
              <pre className="sa-code-pre">{execResult.output}</pre>
            </div>
          )}
        </section>
      </div>

      {/* Search & 16 Apps Explorer */}
      <section className="sa-card sa-glass">
        <div className="sa-card-head">
          <div className="sa-card-title-row">
            <span className="sa-icon-box">
              <Cpu size={16} />
            </span>
            <div>
              <div className="sa-card-title">Capability Apps & Tool Catalog</div>
              <div className="sa-card-sub">
                Search across {totals.entries} tools or launch any app in OpenUI AI Chat
              </div>
            </div>
          </div>
          <form onSubmit={handleSearch} className="sa-search-form">
            <input
              className="sa-input"
              placeholder="Search tools (e.g. screenshot, binary, crawl)..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button type="submit" className="sa-btn sa-btn-primary">
              <Search size={13} /> Search
            </button>
          </form>
        </div>

        {query.trim() && matches.length > 0 && (
          <div className="sa-matches-grid">
            {matches.slice(0, 9).map((m) => (
              <div key={m.id} className="sa-match-chip">
                <div className="sa-mono sa-text-signal">{m.id}</div>
                <div className="sa-card-sub">{m.description || m.domain}</div>
              </div>
            ))}
          </div>
        )}

        <div className="sa-apps-grid">
          {apps.map((app) => (
            <div key={app.name} className="sa-app-tile">
              <div className="sa-card-head">
                <div>
                  <div className="sa-card-title">{app.name}</div>
                  <div className="sa-card-sub">{app.domain}</div>
                </div>
                <span className="sa-pill sa-pill-signal">{app.toolCount}</span>
              </div>
              <p className="sa-card-desc">{app.when_to_use}</p>
              <div className="sa-card-actions">
                <button
                  type="button"
                  className="sa-btn sa-btn-ghost"
                  onClick={() =>
                    onAskAgent(
                      `Load cap-${app.name} and show me an interactive UI for its top tools.`,
                    )
                  }
                >
                  <Sparkles size={12} /> Open in AI
                </button>
                {app.entry_tools[0] && (
                  <button
                    type="button"
                    className="sa-btn sa-btn-ghost"
                    onClick={() =>
                      setCode(
                        `return await codemode.call('${app.name}.${app.entry_tools[0].name}', {});`,
                      )
                    }
                  >
                    <Activity size={12} /> {app.entry_tools[0].name}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
