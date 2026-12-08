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
import { useCallback, useEffect, useState, type FormEvent } from "react";

interface AppSummary {
  name: string;
  domain: string;
  toolCount: number;
  when_to_use: string;
  entry_tools?: Array<{ name: string; description: string }>;
  triggers?: string[];
}

interface ToolMatch {
  id?: string;
  tool?: string;
  name?: string;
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
  loop: {
    running: boolean;
    ticks: number;
    halted?: boolean;
    haltReason?: string | null;
    lastTickAt?: string | null;
  };
  bridge: { configured: boolean; paused?: boolean; tickets?: number; error?: string };
}

interface Totals {
  entries: number;
  unique: number;
  apps: number;
}

interface ToolsPayload {
  query?: string;
  matches?: unknown;
  totals?: Totals;
  apps?: AppSummary[];
}

interface AutonomyPayload {
  snapshot?: unknown;
  result?: unknown;
  error?: string;
}

interface ConfigPayload {
  providerName?: string;
  baseUrl?: string;
  model?: string;
  keySource?: string;
  hasApiKey?: boolean;
  configured?: boolean;
  ok?: boolean;
  error?: string;
}

interface StatusPayload {
  llmConfigured?: boolean;
  providerName?: string;
  model?: string;
  baseUrl?: string;
  totals?: Totals;
  autonomy?: unknown;
}

const EXEC_TIMEOUT_MS = 30_000;

/** Error carrying the HTTP status and parsed server payload. */
class ApiError extends Error {
  readonly status: number;
  readonly payload: unknown;

  constructor(message: string, status: number, payload?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.payload = payload;
  }
}

function errorMessage(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}

async function parseJsonSafe(res: Response): Promise<unknown> {
  const text = await res.text().catch(() => "");
  if (!text) return null;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return text;
  }
}

function extractApiMessage(data: unknown, res: Response): string {
  if (data && typeof data === "object") {
    const record = data as Record<string, unknown>;
    for (const key of ["error", "message", "detail"]) {
      const value = record[key];
      if (typeof value === "string" && value.trim()) return value.trim();
    }
  }
  return `${res.status} ${res.statusText || "Request failed"}`;
}

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, init);
  } catch (err) {
    throw new ApiError(`Network error: ${errorMessage(err)}`, 0);
  }
  const data = await parseJsonSafe(res);
  if (!res.ok) {
    throw new ApiError(extractApiMessage(data, res), res.status, data);
  }
  return data as T;
}

function postJson<T>(url: string, body: unknown): Promise<T> {
  return requestJson<T>(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

function getJson<T>(url: string): Promise<T> {
  return requestJson<T>(url);
}

function isAutonomySnapshot(value: unknown): value is AutonomySnapshot {
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  return (
    (record.mode === "observe" || record.mode === "armed") &&
    Boolean(record.queue) &&
    typeof record.queue === "object" &&
    Boolean(record.loop) &&
    typeof record.loop === "object"
  );
}

function mergeSnapshot(
  prev: AutonomySnapshot | null,
  next: AutonomySnapshot,
): AutonomySnapshot {
  if (!prev) return next;
  return {
    ...prev,
    ...next,
    queue: { ...prev.queue, ...next.queue },
    loop: { ...prev.loop, ...next.loop },
    bridge: { ...prev.bridge, ...next.bridge },
  };
}

function normalizeMatches(raw: unknown): ToolMatch[] {
  let list: unknown[] = [];
  if (Array.isArray(raw)) {
    list = raw;
  } else if (raw && typeof raw === "object") {
    const record = raw as Record<string, unknown>;
    for (const key of ["matches", "tools", "results"]) {
      if (Array.isArray(record[key])) {
        list = record[key] as unknown[];
        break;
      }
    }
  }

  const out: ToolMatch[] = [];
  for (const item of list) {
    if (!item || typeof item !== "object") continue;
    const record = item as Record<string, unknown>;
    const id =
      (typeof record.id === "string" && record.id) ||
      (typeof record.tool === "string" && record.tool) ||
      (typeof record.name === "string" && record.name) ||
      "";
    if (!id) continue;
    out.push({
      id,
      tool: typeof record.tool === "string" ? record.tool : undefined,
      app: typeof record.app === "string" ? record.app : undefined,
      domain: typeof record.domain === "string" ? record.domain : undefined,
      description:
        typeof record.description === "string" ? record.description : undefined,
    });
  }
  return out;
}

function summarizeResult(result: unknown): string {
  if (result === undefined || result === null) return "";
  const text = typeof result === "string" ? result : JSON.stringify(result);
  if (!text) return "";
  return text.length > 140 ? `${text.slice(0, 137)}…` : text;
}

export function ImmersiveCommandDeck({
  onAskAgent,
}: {
  onAskAgent?: (prompt: string) => void;
}) {
  const [apps, setApps] = useState<AppSummary[]>([]);
  const [totals, setTotals] = useState<Totals>({
    entries: 650,
    unique: 531,
    apps: 16,
  });
  const [query, setQuery] = useState("");
  const [lastQuery, setLastQuery] = useState<string | null>(null);
  const [matches, setMatches] = useState<ToolMatch[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [loadErrors, setLoadErrors] = useState<string[]>([]);
  const [autonomy, setAutonomy] = useState<AutonomySnapshot | null>(null);
  const [autonomyNote, setAutonomyNote] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);
  const [autonomyBusy, setAutonomyBusy] = useState(false);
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
  const [running, setRunning] = useState(false);
  const [providerName, setProviderName] = useState("DeepAI Code Tunnel");
  const [baseUrl, setBaseUrl] = useState("http://127.0.0.1:18080/v1");
  const [modelName, setModelName] = useState("deepseek-chat");
  const [apiKey, setApiKey] = useState("");
  const [hasStoredKey, setHasStoredKey] = useState(false);
  const [configNote, setConfigNote] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);
  const [savingConfig, setSavingConfig] = useState(false);
  const [askHint, setAskHint] = useState<string | null>(null);

  const busy = running || savingConfig || autonomyBusy;

  const applyToolsPayload = useCallback((data: ToolsPayload) => {
    if (data.apps) setApps(data.apps);
    if (data.totals) setTotals(data.totals);
    setMatches(normalizeMatches(data.matches));
  }, []);

  const applyConfigPayload = useCallback((data: ConfigPayload) => {
    if (data.providerName) setProviderName(data.providerName);
    if (data.baseUrl) setBaseUrl(data.baseUrl);
    if (data.model) setModelName(data.model);
    if (typeof data.hasApiKey === "boolean") setHasStoredKey(data.hasApiKey);
  }, []);

  const applySnapshot = useCallback((snapshot: unknown) => {
    if (!isAutonomySnapshot(snapshot)) return;
    setAutonomy((prev) => mergeSnapshot(prev, snapshot));
  }, []);

  const loadAll = useCallback(async () => {
    const [toolsRes, autoRes, cfgRes, statusRes] = await Promise.allSettled([
      getJson<ToolsPayload>("/api/tools?limit=24"),
      getJson<AutonomyPayload>("/api/autonomy"),
      getJson<ConfigPayload>("/api/config"),
      getJson<StatusPayload>("/api/status"),
    ]);
    const errors: string[] = [];

    if (toolsRes.status === "fulfilled") {
      applyToolsPayload(toolsRes.value);
    } else {
      errors.push(`tools: ${errorMessage(toolsRes.reason)}`);
    }

    if (autoRes.status === "fulfilled") {
      applySnapshot(autoRes.value.snapshot);
    } else {
      errors.push(`autonomy: ${errorMessage(autoRes.reason)}`);
    }

    if (cfgRes.status === "fulfilled") {
      applyConfigPayload(cfgRes.value);
    } else {
      errors.push(`config: ${errorMessage(cfgRes.reason)}`);
    }

    if (statusRes.status === "fulfilled") {
      const status = statusRes.value;
      if (status.totals) setTotals(status.totals);
      if (autoRes.status === "rejected") applySnapshot(status.autonomy);
      if (cfgRes.status === "rejected") applyConfigPayload(status);
    } else {
      errors.push(`status: ${errorMessage(statusRes.reason)}`);
    }

    setLoadErrors(errors);
  }, [applyToolsPayload, applySnapshot, applyConfigPayload]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const askAgent = useCallback(
    (prompt: string) => {
      if (onAskAgent) {
        setAskHint(null);
        onAskAgent(prompt);
      } else {
        setAskHint(
          "AI chat is not connected in this view. Open the Command Deck from OpenUI AI Chat to launch this prompt.",
        );
      }
    },
    [onAskAgent],
  );

  async function handleSearch(e: FormEvent) {
    e.preventDefault();
    if (searching) return;
    const q = query.trim();
    setLastQuery(q);
    setSearching(true);
    setSearchError(null);
    try {
      const data = await getJson<ToolsPayload>(
        `/api/tools?q=${encodeURIComponent(q)}&limit=24`,
      );
      applyToolsPayload(data);
    } catch (err) {
      setMatches([]);
      setSearchError(errorMessage(err));
    } finally {
      setSearching(false);
    }
  }

  const autonomyAction = useCallback(
    async (body: Record<string, unknown>): Promise<AutonomyPayload | null> => {
      setAutonomyBusy(true);
      setAutonomyNote(null);
      try {
        const data = await postJson<AutonomyPayload>("/api/autonomy", body);
        applySnapshot(data.snapshot);
        return data;
      } catch (err) {
        setAutonomyNote({ ok: false, text: errorMessage(err) });
        return null;
      } finally {
        setAutonomyBusy(false);
      }
    },
    [applySnapshot],
  );

  const armed = autonomy?.mode === "armed";

  async function runAutonomyAction(
    body: Record<string, unknown>,
    successText: string,
  ) {
    const data = await autonomyAction(body);
    if (!data) return;
    const summary = summarizeResult(data.result);
    setAutonomyNote({
      ok: true,
      text: summary ? `${successText} · ${summary}` : successText,
    });
  }

  async function handleModeToggle() {
    await runAutonomyAction(
      { type: "set_mode", mode: armed ? "observe" : "armed" },
      armed ? "Switched to observe." : "Gate armed.",
    );
  }

  async function handleTick() {
    await runAutonomyAction({ type: "tick" }, "Tick complete.");
  }

  async function handleLoopToggle() {
    const loopRunning = autonomy?.loop.running ?? false;
    await runAutonomyAction(
      { type: loopRunning ? "stop_loop" : "start_loop" },
      loopRunning ? "Loop stopped." : "Loop started.",
    );
  }

  async function handleAddGoal(e: FormEvent) {
    e.preventDefault();
    const text = goalText.trim();
    if (!text) return;
    const data = await autonomyAction({
      type: "add_goal",
      text,
      title: goalTitle.trim(),
    });
    if (data) {
      setGoalTitle("");
      setGoalText("");
      setAutonomyNote({ ok: true, text: "Goal queued." });
    }
  }

  async function handleExecute() {
    setRunning(true);
    setExecResult(null);
    try {
      const data = await postJson<{
        ok?: boolean;
        durationMs?: number;
        result?: unknown;
        error?: string;
      }>("/api/tools", { code, timeout_ms: EXEC_TIMEOUT_MS });

      let shown: unknown = data.result;
      if (
        shown &&
        typeof shown === "object" &&
        typeof (shown as { result?: unknown }).result === "string"
      ) {
        const inner = shown as { result: string };
        try {
          shown = { ...(shown as object), result: JSON.parse(inner.result) };
        } catch {
          // keep raw string
        }
      }

      const ok = data.ok !== false;
      setExecResult({
        ok,
        durationMs: data.durationMs,
        output: ok
          ? (JSON.stringify(shown, null, 2) ?? String(shown))
          : data.error || "Execution failed",
      });
    } catch (err) {
      setExecResult({ ok: false, output: errorMessage(err) });
    } finally {
      setRunning(false);
    }
  }

  function applyPreset(name: string, url: string, model: string) {
    setProviderName(name);
    setBaseUrl(url);
    setModelName(model);
    setConfigNote(null);
  }

  async function saveLlmConfig(e: FormEvent) {
    e.preventDefault();
    setSavingConfig(true);
    setConfigNote(null);
    try {
      const data = await postJson<ConfigPayload>("/api/config", {
        providerName,
        baseUrl,
        model: modelName,
        apiKey,
        persist: true,
      });
      if (data.providerName) setProviderName(data.providerName);
      if (data.baseUrl) setBaseUrl(data.baseUrl);
      if (data.model) setModelName(data.model);
      if (typeof data.hasApiKey === "boolean") setHasStoredKey(data.hasApiKey);
      setApiKey("");
      setConfigNote({
        ok: true,
        text: `Connected to ${data.providerName ?? providerName} · ${
          data.model ?? modelName
        }${data.keySource ? ` (key: ${data.keySource})` : ""} — saved to runtime + ui/.env.local.`,
      });
    } catch (err) {
      setConfigNote({ ok: false, text: errorMessage(err) });
    } finally {
      setSavingConfig(false);
    }
  }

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

      {loadErrors.length > 0 && (
        <div className="sa-inline-note sa-text-warn" role="alert">
          Some panels failed to load: {loadErrors.join(" · ")}
        </div>
      )}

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
              aria-label="Goal title (optional)"
              placeholder="Goal title (optional)"
              value={goalTitle}
              onChange={(e) => setGoalTitle(e.target.value)}
            />
            <div className="sa-input-row">
              <input
                className="sa-input"
                aria-label="New autonomy goal"
                placeholder="Queue a new autonomy goal..."
                value={goalText}
                onChange={(e) => setGoalText(e.target.value)}
              />
              <button
                type="submit"
                className="sa-btn sa-btn-primary"
                disabled={busy || !goalText.trim()}
              >
                <Plus size={14} /> {autonomyBusy ? "Working…" : "Add"}
              </button>
            </div>
          </form>

          <div className="sa-card-actions">
            <button
              type="button"
              className={`sa-btn ${armed ? "sa-btn-ghost" : "sa-btn-primary"}`}
              disabled={busy}
              onClick={() => void handleModeToggle()}
            >
              {armed ? "Switch to Observe" : "Arm Gate"}
            </button>
            <button
              type="button"
              className="sa-btn sa-btn-ghost"
              disabled={busy}
              onClick={() => void handleTick()}
            >
              <Zap size={13} /> Tick Loop
            </button>
            <button
              type="button"
              className="sa-btn sa-btn-ghost"
              disabled={busy}
              onClick={() => void handleLoopToggle()}
            >
              {autonomy?.loop.running ? "Stop Loop" : "Start Loop"}
            </button>
            <button
              type="button"
              className="sa-btn sa-btn-ghost"
              onClick={() =>
                askAgent(
                  "Inspect autonomy_status and render an AutonomyStatusPanel with recommendations.",
                )
              }
            >
              <Bot size={13} /> Open in AI Chat
            </button>
          </div>

          {autonomyNote && (
            <div
              className={`sa-inline-note ${autonomyNote.ok ? "" : "sa-text-warn"}`}
              role={autonomyNote.ok ? "status" : "alert"}
            >
              {autonomyNote.text}
            </div>
          )}
          {askHint && (
            <div className="sa-inline-note sa-text-warn" role="status">
              {askHint}
            </div>
          )}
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
              <Play size={13} /> {running ? "Running…" : "Run"}
            </button>
          </div>

          <textarea
            className="sa-code-editor"
            aria-label="Code to execute in code mode"
            rows={4}
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />

          {execResult && (
            <div className="sa-code-block-wrap" aria-live="polite">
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

        {/* Model & DeepAI Code Tunnel */}
        <section className="sa-card sa-glass">
          <div className="sa-card-head">
            <div className="sa-card-title-row">
              <span className="sa-icon-box">
                <Sparkles size={16} />
              </span>
              <div>
                <div className="sa-card-title">Model & DeepAI Code Tunnel</div>
                <div className="sa-card-sub">
                  Connect free models from DeepAI Code, Ollama, or any OpenAI-compatible tunnel
                </div>
              </div>
            </div>
            <span className="sa-pill sa-pill-signal">{providerName}</span>
          </div>

          <div className="sa-card-actions">
            <button
              type="button"
              className="sa-btn sa-btn-ghost"
              onClick={() =>
                applyPreset(
                  "DeepAI Code Tunnel",
                  "http://127.0.0.1:18080/v1",
                  "deepseek-chat",
                )
              }
            >
              DeepAI Code Preset
            </button>
            <button
              type="button"
              className="sa-btn sa-btn-ghost"
              onClick={() =>
                applyPreset(
                  "Ollama Local",
                  "http://127.0.0.1:11434/v1",
                  "qwen2.5-coder:latest",
                )
              }
            >
              Ollama Preset
            </button>
          </div>

          <form onSubmit={saveLlmConfig} className="sa-goal-form">
            <input
              className="sa-input"
              aria-label="Provider name"
              placeholder="Provider name (e.g. DeepAI Code Tunnel)"
              value={providerName}
              onChange={(e) => setProviderName(e.target.value)}
            />
            <input
              className="sa-input"
              aria-label="Base URL"
              placeholder="Base URL (e.g. http://127.0.0.1:18080/v1)"
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
            />
            <div className="sa-input-row">
              <input
                className="sa-input"
                aria-label="Model ID"
                placeholder="Model ID (e.g. deepseek-chat)"
                value={modelName}
                onChange={(e) => setModelName(e.target.value)}
              />
              <input
                className="sa-input"
                type="password"
                aria-label="API key"
                placeholder="API key (optional for local)"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
              />
            </div>
            {hasStoredKey && !apiKey && (
              <div className="sa-inline-note">
                A key is already configured; leave the field blank to keep it.
              </div>
            )}
            {configNote && (
              <div
                className={`sa-inline-note ${configNote.ok ? "" : "sa-text-warn"}`}
                role={configNote.ok ? "status" : "alert"}
              >
                {configNote.text}
              </div>
            )}
            <div className="sa-card-actions">
              <button
                type="submit"
                className="sa-btn sa-btn-primary"
                disabled={busy}
              >
                {savingConfig ? "Saving…" : "Save & Connect"}
              </button>
            </div>
          </form>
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
              aria-label="Search tools"
              placeholder="Search tools (e.g. screenshot, binary, crawl)..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button
              type="submit"
              className="sa-btn sa-btn-primary"
              disabled={searching}
            >
              <Search size={13} /> {searching ? "Searching…" : "Search"}
            </button>
          </form>
        </div>

        {lastQuery !== null && query.trim() === lastQuery && (
          <div className="sa-code-block-wrap" aria-live="polite">
            {searching && (
              <div className="sa-inline-note">
                Searching “{lastQuery || "all tools"}”…
              </div>
            )}
            {searchError && (
              <div className="sa-inline-note sa-text-warn" role="alert">
                Search failed: {searchError}
              </div>
            )}
            {!searching && !searchError && matches.length === 0 && (
              <div className="sa-inline-note">
                No tools matched “{lastQuery}”. Try a shorter term.
              </div>
            )}
            {!searching && matches.length > 0 && (
              <div className="sa-matches-grid">
                {matches.map((m, index) => (
                  <div key={`${m.id}-${index}`} className="sa-match-chip">
                    <div className="sa-mono sa-text-signal">{m.id}</div>
                    <div className="sa-card-sub">{m.description || m.domain}</div>
                    <button
                      type="button"
                      className="sa-btn sa-btn-ghost"
                      onClick={() =>
                        askAgent(`Load the tool ${m.id} and show me how to use it.`)
                      }
                    >
                      <Sparkles size={12} /> Open in AI
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {askHint && (
          <div className="sa-inline-note sa-text-warn" role="status">
            {askHint}
          </div>
        )}

        <div className="sa-apps-grid">
          {apps.map((app) => {
            const entryName = app.entry_tools?.[0]?.name;
            return (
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
                      askAgent(
                        `Load cap-${app.name} and show me an interactive UI for its top tools.`,
                      )
                    }
                  >
                    <Sparkles size={12} /> Open in AI
                  </button>
                  {entryName && (
                    <button
                      type="button"
                      className="sa-btn sa-btn-ghost"
                      onClick={() =>
                        setCode(
                          `return await codemode.call(${JSON.stringify(
                            `${app.name}.${entryName}`,
                          )}, {});`,
                        )
                      }
                    >
                      <Activity size={12} /> {entryName}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
