"use client";

import {
  Activity,
  Bot,
  CheckCircle2,
  Cpu,
  Play,
  Plus,
  Shield,
  ShieldAlert,
  Sparkles,
  Terminal,
  X,
  Zap,
} from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";

import { ANYTHING_LOGO } from "@/lib/starters";

interface AppSummary {
  name: string;
  /** Gateway namespace the app's tools actually live under. Differs from the
   * display name for several apps (webcrawl-anything -> webcrawl,
   * parse-anything / mcp-anything / CLI-Anything -> cli-bridge, ...). */
  upstream?: string;
  domain: string;
  toolCount: number;
  when_to_use: string;
  entry_tools?: Array<{ name: string; description: string }>;
  triggers?: string[];
}

/** Real catalog name of one of an app's tools: <upstream>.<tool>. */
function toolFullName(app: AppSummary, toolName: string): string {
  return `${app.upstream || app.name}.${toolName}`;
}

interface ToolSchema {
  tool: string;
  description?: string;
  inputSchema?: {
    type?: string;
    properties?: Record<
      string,
      { type?: string; description?: string; enum?: unknown[] }
    >;
    required?: string[];
  };
}

/** The catalog entry tool currently open in the detail panel. */
interface ToolDetailSelection {
  app: AppSummary;
  toolName: string;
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

interface ExecOutcome {
  ok: boolean;
  durationMs?: number;
  output: string;
}

/** Shape a POST /api/tools response into displayable output (shared by the
 * code-mode runner and the tool detail panel). */
function renderExecOutcome(data: {
  ok?: boolean;
  durationMs?: number;
  result?: unknown;
  error?: string;
}): ExecOutcome {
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
  return {
    ok,
    durationMs: data.durationMs,
    output: ok
      ? (JSON.stringify(shown, null, 2) ?? String(shown))
      : data.error || "Execution failed",
  };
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
  const [loadErrors, setLoadErrors] = useState<string[]>([]);
  const [toolDetail, setToolDetail] = useState<ToolDetailSelection | null>(null);
  const [toolSchema, setToolSchema] = useState<ToolSchema | null>(null);
  const [toolSchemaError, setToolSchemaError] = useState<string | null>(null);
  const [toolArgs, setToolArgs] = useState("{}");
  const [toolRun, setToolRun] = useState<ExecOutcome | null>(null);
  const [toolRunning, setToolRunning] = useState(false);
  const runnerRef = useRef<HTMLElement | null>(null);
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

  /** Open the detail panel for one of an app's entry tools and fetch its real
   * schema from the gateway (GET /api/tools?describe=...). */
  const openToolDetail = useCallback(
    async (app: AppSummary, toolName: string) => {
      const fullName = toolFullName(app, toolName);
      setToolDetail({ app, toolName });
      setToolSchema(null);
      setToolSchemaError(null);
      setToolArgs("{}");
      setToolRun(null);
      try {
        const data = await getJson<{ schema?: ToolSchema }>(
          `/api/tools?describe=${encodeURIComponent(fullName)}`,
        );
        if (data.schema) {
          setToolSchema(data.schema);
        } else {
          setToolSchemaError("The gateway returned no schema for this tool.");
        }
      } catch (err) {
        setToolSchemaError(errorMessage(err));
      }
    },
    [],
  );

  const closeToolDetail = useCallback(() => {
    setToolDetail(null);
    setToolRun(null);
    setToolRunning(false);
  }, []);

  // Close the tool panel on Escape.
  useEffect(() => {
    if (!toolDetail) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeToolDetail();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toolDetail, closeToolDetail]);

  /** Execute a code-mode snippet through POST /api/tools. */
  const executeSnippet = useCallback(async (snippet: string) => {
    const data = await postJson<{
      ok?: boolean;
      durationMs?: number;
      result?: unknown;
      error?: string;
    }>("/api/tools", { code: snippet, timeout_ms: EXEC_TIMEOUT_MS });
    return renderExecOutcome(data);
  }, []);

  /** Run the panel's tool with the edited JSON args, in place. */
  async function handleRunTool() {
    if (!toolDetail || toolRunning) return;
    const fullName = toolFullName(toolDetail.app, toolDetail.toolName);
    let args: unknown;
    try {
      args = JSON.parse(toolArgs);
      if (!args || typeof args !== "object" || Array.isArray(args)) {
        throw new Error("args must be a JSON object");
      }
    } catch (err) {
      setToolRun({
        ok: false,
        output: `Invalid arguments JSON: ${errorMessage(err)}`,
      });
      return;
    }
    setToolRunning(true);
    setToolRun(null);
    try {
      const outcome = await executeSnippet(
        `return await codemode.call(${JSON.stringify(fullName)}, ${JSON.stringify(args)});`,
      );
      setToolRun(outcome);
    } catch (err) {
      setToolRun({ ok: false, output: errorMessage(err) });
    } finally {
      setToolRunning(false);
    }
  }

  /** Load the panel's invocation into the Live Code-Mode Runner and scroll
   * to it, for editing/running in the full editor. */
  function handleLoadInRunner() {
    if (!toolDetail) return;
    const fullName = toolFullName(toolDetail.app, toolDetail.toolName);
    setCode(
      `return await codemode.call(${JSON.stringify(fullName)}, ${toolArgs.trim() || "{}"});`,
    );
    closeToolDetail();
    requestAnimationFrame(() => {
      runnerRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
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
      setExecResult(await executeSnippet(code));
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
        <Image
          src={ANYTHING_LOGO}
          alt="Anything"
          width={136}
          height={136}
          style={{ borderRadius: 28 }}
          className="sa-deck-logo"
        />
        <div className="sa-eyebrow">OPENUI + SUPER-ANYTHING COMMAND DECK</div>
        <h1 className="sa-deck-title">
          One call. <span className="sa-text-signal">Every capability.</span>
        </h1>
        <p className="sa-deck-sub">
          Zero-login interactive workspace for {totals.apps} apps, {totals.entries} tools,
          Autonomy-Anything goal queue, and live code-mode execution.
        </p>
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
        {/* Newcomer guide link (Agent AL follow-up, 2026-12-08) */}
        <div style={{ textAlign: "center", marginTop: 16 }}>
          <a
            href="/guide"
            className="sa-btn-ghost"
            style={{ display: "inline-flex", textDecoration: "none" }}
          >
            New here? Read the 2-minute guide →
          </a>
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
        <section className="sa-card sa-glass" id="sa-runner" ref={runnerRef}>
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

      {/* 16 Apps Explorer */}
      <section className="sa-card sa-glass">
        <div className="sa-card-head">
          <div className="sa-card-title-row">
            <span className="sa-icon-box">
              <Cpu size={16} />
            </span>
            <div>
              <div className="sa-card-title">Capability Apps & Tool Catalog</div>
              <div className="sa-card-sub">
                All {totals.apps} apps · launch one in OpenUI AI Chat, or open its
                entry tool to inspect the real schema and run it
              </div>
            </div>
          </div>
        </div>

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
                      onClick={() => void openToolDetail(app, entryName)}
                      aria-haspopup="dialog"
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

      {/* Tool detail panel: real schema + working invocation for one entry tool */}
      {toolDetail && (
        <div
          className="sa-tool-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeToolDetail();
          }}
        >
          <div
            className="sa-card sa-tool-panel"
            role="dialog"
            aria-modal="true"
            aria-label={`Tool details for ${toolDetail.app.name}.${toolDetail.toolName}`}
          >
            <div className="sa-card-head">
              <div>
                <div className="sa-mono sa-text-signal">
                  {toolFullName(toolDetail.app, toolDetail.toolName)}
                </div>
                <div className="sa-card-sub">
                  {toolDetail.app.name} · {toolDetail.app.domain} · entry tool
                </div>
              </div>
              <button
                type="button"
                className="sa-btn sa-btn-ghost"
                onClick={closeToolDetail}
                aria-label="Close tool details"
              >
                <X size={14} />
              </button>
            </div>

            {(toolDetail.app.entry_tools?.length ?? 0) > 1 && (
              <div className="sa-card-actions">
                {toolDetail.app.entry_tools?.map((t) => (
                  <button
                    key={t.name}
                    type="button"
                    className={`sa-btn ${
                      t.name === toolDetail.toolName
                        ? "sa-btn-primary"
                        : "sa-btn-ghost"
                    }`}
                    onClick={() => void openToolDetail(toolDetail.app, t.name)}
                  >
                    {t.name}
                  </button>
                ))}
              </div>
            )}

            <p className="sa-card-desc">
              {toolSchema?.description ??
                toolDetail.app.entry_tools?.find(
                  (t) => t.name === toolDetail.toolName,
                )?.description ??
                toolDetail.app.when_to_use}
            </p>

            {toolSchemaError && (
              <div className="sa-inline-note sa-text-warn" role="alert">
                Schema lookup failed: {toolSchemaError}. The tool can still be
                run below or loaded into the runner.
              </div>
            )}
            {!toolSchema && !toolSchemaError && (
              <div className="sa-inline-note">Loading the real tool schema…</div>
            )}

            {toolSchema?.inputSchema && (
              <div className="sa-tool-params">
                <div className="sa-card-title">Parameters</div>
                {Object.keys(toolSchema.inputSchema.properties ?? {}).length ===
                0 ? (
                  <div className="sa-card-sub">
                    No parameters — this tool runs with an empty argument object.
                  </div>
                ) : (
                  Object.entries(toolSchema.inputSchema.properties ?? {}).map(
                    ([name, prop]) => (
                      <div key={name} className="sa-tool-param">
                        <span className="sa-mono">{name}</span>
                        {prop.type && (
                          <span className="sa-pill">{prop.type}</span>
                        )}
                        {toolSchema.inputSchema?.required?.includes(name) && (
                          <span className="sa-pill sa-pill-warn">required</span>
                        )}
                        {prop.description && (
                          <span className="sa-card-sub">{prop.description}</span>
                        )}
                      </div>
                    ),
                  )
                )}
              </div>
            )}

            <div>
              <div className="sa-card-title">Arguments (JSON)</div>
              <textarea
                className="sa-code-editor"
                aria-label="Tool arguments as JSON"
                rows={3}
                value={toolArgs}
                onChange={(e) => setToolArgs(e.target.value)}
              />
            </div>

            <div className="sa-card-actions">
              <button
                type="button"
                className="sa-btn sa-btn-primary"
                disabled={toolRunning}
                onClick={() => void handleRunTool()}
              >
                <Play size={13} /> {toolRunning ? "Running…" : "Run tool"}
              </button>
              <button
                type="button"
                className="sa-btn sa-btn-ghost"
                onClick={handleLoadInRunner}
              >
                <Terminal size={13} /> Load in Runner
              </button>
              <button
                type="button"
                className="sa-btn sa-btn-ghost"
                onClick={() =>
                  askAgent(
                    `Load the tool ${toolFullName(toolDetail.app, toolDetail.toolName)} and show me how to use it.`,
                  )
                }
              >
                <Sparkles size={12} /> Open in AI
              </button>
            </div>

            {toolRun && (
              <div className="sa-code-block-wrap" aria-live="polite">
                <div className="sa-meta-row">
                  <span
                    className={`sa-pill ${toolRun.ok ? "sa-pill-ok" : "sa-pill-danger"}`}
                  >
                    <CheckCircle2 size={11} /> {toolRun.ok ? "success" : "error"}
                  </span>
                  {typeof toolRun.durationMs === "number" && (
                    <span className="sa-mono-label">{toolRun.durationMs}ms</span>
                  )}
                </div>
                <pre className="sa-code-pre">{toolRun.output}</pre>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
