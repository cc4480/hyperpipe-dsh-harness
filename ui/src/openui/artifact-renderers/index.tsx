"use client";

/**
 * Artifact renderer registrations for Anything OpenUI Studio.
 *
 * The Studio already has artifact storage wired (`src/lib/appStorage.ts` ->
 * `/api/artifacts`) but no artifact *types*: nothing declares what a stored
 * artifact can contain or how it should be drawn. This module is that
 * declaration. It builds typed renderers with `defineArtifactRenderer`,
 * groups them with `defineArtifactCategories`, and exposes the result as a
 * stable props object to spread onto `<AgentInterface>`:
 *
 * ```tsx
 * <AgentInterface llm={llm} storage={appStorage} {...appArtifactRegistry} />
 * ```
 *
 * Each type is grounded in an existing Studio domain component or output:
 *
 * | type                    | content                               | producer                        |
 * | ----------------------- | ------------------------------------- | ------------------------------- |
 * | `capability_directory`  | normalized `CapabilityCard` props     | `load_capability_skill`         |
 * | `tool_execution_card`   | `ToolExecutionCard` props             | `codemode_execute`              |
 * | `autonomy_status_panel` | `AutonomyStatusPanel` props           | autonomy-anything tools         |
 * | `superagent_ticket_card`| `SuperagentTicketCard` props          | superagent orchestrator         |
 * | `openui_program`        | OpenUI Lang source (+ form state)      | saved generative UI             |
 *
 * Renderers are matched two ways by the SDK: by `toolName` for streamed tool
 * calls, and by `type` for artifacts opened from storage (the artifact
 * browser). The storage path works today; the tool-call path fires for the
 * tool names listed in {@link ARTIFACT_TOOL_NAMES} whenever the stream
 * surfaces them as standalone calls.
 */

import {
  artifactViewId,
  defineArtifactCategories,
  defineArtifactRenderer,
  lookupArtifactRenderer,
  parseArtifactViewId,
  useArtifactRendererRegistry,
} from "@openuidev/react-headless";
import type {
  ArtifactRendererConfig,
  ArtifactRendererControls,
} from "@openuidev/react-headless";
import { Renderer, type LibraryActionEvent } from "@openuidev/react-lang";
import {
  Activity,
  AlertTriangle,
  Bot,
  CheckCircle2,
  Clock,
  Code2,
  Cpu,
  Shield,
  ShieldAlert,
  Terminal,
} from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import { z } from "zod/v4";

import {
  AutonomyStatusPanelSchema,
  CapabilityCardSchema,
  SuperagentTicketCardSchema,
  ToolExecutionCardSchema,
} from "@/components/super-anything";
import {
  SuperagentTicketCardView,
  ticketTone,
} from "@/components/super-anything/SuperagentTicketCard";
import { library } from "@/lib/library";

// ── Catalog ────────────────────────────────────────────────────────────────

/** One Super-Anything capability app, already normalized to `CapabilityCard` props. */
export type CapabilityCardContent = z.infer<typeof CapabilityCardSchema>;
/** The payload of a code-mode execution, same shape the OpenUI component takes. */
export type ToolExecutionContent = z.infer<typeof ToolExecutionCardSchema>;
/** Flattened autonomy/superagent gate snapshot. */
export type AutonomyStatusContent = z.infer<typeof AutonomyStatusPanelSchema>;
/** One superagent orchestrator ticket. */
export type SuperagentTicketContent = z.infer<typeof SuperagentTicketCardSchema>;

/** A whole capability directory: totals plus one normalized card per app. */
export interface CapabilityDirectoryContent {
  totals: { entries: number; unique: number; apps: number };
  apps: CapabilityCardContent[];
  generatedAt?: string;
}

/** A saved OpenUI Lang program, re-rendered with the Studio's component library. */
export interface OpenUIProgramContent {
  title?: string;
  code: string;
  /** Persisted form state, forwarded to the OpenUI renderer. */
  initialState?: Record<string, unknown>;
}

/** The content payload of every Studio artifact type, keyed by its `type` id. */
export interface AppArtifactContentMap {
  capability_directory: CapabilityDirectoryContent;
  tool_execution_card: ToolExecutionContent;
  autonomy_status_panel: AutonomyStatusContent;
  superagent_ticket_card: SuperagentTicketContent;
  openui_program: OpenUIProgramContent;
}

/** Literal union of the artifact types registered by this module. */
export type AppArtifactType = keyof AppArtifactContentMap;
/** Content payload for one artifact type. */
export type AppArtifactContent<T extends AppArtifactType> = AppArtifactContentMap[T];

/** Semantic names for the type ids, so call sites never hand-write a string. */
export const ARTIFACT_TYPES = {
  capabilityDirectory: "capability_directory",
  toolExecution: "tool_execution_card",
  autonomyStatus: "autonomy_status_panel",
  superagentTicket: "superagent_ticket_card",
  openuiProgram: "openui_program",
} as const satisfies Record<string, AppArtifactType>;

/** Every registered artifact type, e.g. for storage filters. */
export const APP_ARTIFACT_TYPES: readonly AppArtifactType[] = Object.values(ARTIFACT_TYPES);

/** Type guard for `type` ids coming back from artifact storage. */
export function isAppArtifactType(value: string): value is AppArtifactType {
  return (APP_ARTIFACT_TYPES as readonly string[]).includes(value);
}

/**
 * Tool names each renderer owns on the tool-call path.
 *
 * The `codemode_execute` / `mcp__codemode__execute` pair and
 * `load_capability_skill` are live Studio tool names. The others are the
 * Super-Anything tool ids the agent reaches through code mode; they only match
 * if a stream adapter ever surfaces them as standalone tool calls (the storage
 * path does not depend on them). `openui_render` is reserved for a future
 * "save generated UI as an artifact" tool.
 */
export const ARTIFACT_TOOL_NAMES: Record<keyof typeof ARTIFACT_TYPES, string | string[]> = {
  capabilityDirectory: "load_capability_skill",
  toolExecution: ["codemode_execute", "mcp__codemode__execute"],
  autonomyStatus: "autonomy-anything.autonomy_status",
  superagentTicket: "orchestrator_read",
  openuiProgram: "openui_render",
};

// ── Envelope helpers ──────────────────────────────────────────────────────

/** What the SDK hands a parser: raw args, raw result, optional stored id. */
interface ArtifactEnvelope {
  args: unknown;
  response: unknown;
  id?: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim().length > 0 ? value : undefined;
}

function asNumber(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

function asBoolean(value: unknown): boolean | undefined {
  return typeof value === "boolean" ? value : undefined;
}

function tryJson(value: string): unknown {
  try {
    return JSON.parse(value) as unknown;
  } catch {
    // Partial JSON while streaming, or plain text: not decodable yet.
    return undefined;
  }
}

/** Accepts an object, or a JSON string that decodes to one. */
function readRecord(value: unknown): Record<string, unknown> | undefined {
  if (isRecord(value)) return value;
  if (typeof value === "string") {
    const parsed = tryJson(value);
    if (isRecord(parsed)) return parsed;
  }
  return undefined;
}

function describeValue(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  try {
    return JSON.stringify(value) ?? String(value);
  } catch {
    return String(value);
  }
}

function prettyJson(value: unknown): string {
  if (typeof value === "string") {
    const parsed = tryJson(value);
    // Plain text (a code-mode log line, an error) stays as-is; JSON is formatted.
    if (parsed === undefined) return value;
    return JSON.stringify(parsed, null, 2) ?? value;
  }
  try {
    return JSON.stringify(value, null, 2) ?? describeValue(value);
  } catch {
    return describeValue(value);
  }
}

function oneLine(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

function truncate(value: string, max: number): string {
  return value.length > max ? `${value.slice(0, max - 1)}…` : value;
}

/** Cheap content revision: the SDK re-registers an entry when (id, version) changes. */
function revisionOf(value: unknown): number {
  let text: string;
  try {
    text = JSON.stringify(value) ?? String(value);
  } catch {
    text = String(value);
  }
  let hash = 5381;
  for (let index = 0; index < text.length; index += 1) {
    hash = ((hash * 33) ^ text.charCodeAt(index)) >>> 0;
  }
  return hash;
}

function metaFor(type: AppArtifactType, id: string, heading: string, content: unknown) {
  return { id, version: revisionOf(content), heading, type };
}

// ── Parsers ────────────────────────────────────────────────────────────────
// Parsers never throw: they run on every stream update with partial args and
// no response, and on the storage path with the stored content as `response`.

const DEFAULT_ENTRY_TOOL = "codemode_search";

/** Normalizes one capability app (capability-map shape or card shape) to card props. */
function toCapabilityCard(app: Record<string, unknown>): CapabilityCardContent | null {
  const entryTools = Array.isArray(app.entry_tools) ? app.entry_tools : [];
  const firstEntry = isRecord(entryTools[0]) ? entryTools[0] : undefined;
  const tools = Array.isArray(app.tools) ? app.tools : undefined;
  const triggers = Array.isArray(app.triggers)
    ? app.triggers.filter((trigger): trigger is string => typeof trigger === "string")
    : undefined;

  const parsed = CapabilityCardSchema.safeParse({
    name: asString(app.name) ?? asString(app.skill) ?? "unknown",
    domain: asString(app.domain) ?? "general",
    toolCount:
      asNumber(app.toolCount) ?? asNumber(app.tool_count) ?? tools?.length ?? entryTools.length,
    firstTool: asString(app.firstTool) ?? asString(firstEntry?.name) ?? DEFAULT_ENTRY_TOOL,
    description: asString(app.description) ?? asString(app.when_to_use) ?? "",
    wired: asBoolean(app.wired),
    triggers: triggers && triggers.length > 0 ? triggers : undefined,
  });
  return parsed.success ? parsed.data : null;
}

function parseCapabilityDirectory({
  args,
  response,
}: ArtifactEnvelope): CapabilityDirectoryContent | null {
  const data = readRecord(response) ?? readRecord(args);
  if (!data) return null;

  const rawApps = Array.isArray(data.apps) ? data.apps : [];
  const apps = rawApps
    .map((app) => (isRecord(app) ? toCapabilityCard(app) : null))
    .filter((app): app is CapabilityCardContent => app !== null);

  // `load_capability_skill(app)` returns a single `appSummary` instead of a directory.
  if (apps.length === 0 && isRecord(data.appSummary)) {
    const single = toCapabilityCard(data.appSummary);
    if (single) apps.push(single);
  }
  if (apps.length === 0) return null;

  const totals: Record<string, unknown> = isRecord(data.totals) ? data.totals : {};
  const toolSum = apps.reduce((sum, app) => sum + app.toolCount, 0);
  return {
    totals: {
      entries: asNumber(totals.entries) ?? toolSum,
      unique: asNumber(totals.unique) ?? toolSum,
      apps: asNumber(totals.apps) ?? apps.length,
    },
    apps,
    generatedAt: asString(data.generatedAt),
  };
}

function parseToolExecution(
  { args, response }: ArtifactEnvelope,
  isStreaming: boolean,
): ToolExecutionContent | null {
  const argRecord = readRecord(args);
  const resultRecord = readRecord(response);
  const hasResponse = response !== null && response !== undefined;
  if (!hasResponse && !isStreaming && !argRecord) return null;

  const toolId =
    asString(resultRecord?.toolId) ??
    asString(resultRecord?.tool_id) ??
    asString(argRecord?.tool) ??
    asString(argRecord?.toolId) ??
    "codemode_execute";

  const statusWord = asString(resultRecord?.status)?.toLowerCase();
  const errorLike = resultRecord?.error !== undefined || resultRecord?.ok === false;
  const status: ToolExecutionContent["status"] =
    statusWord === "success" || statusWord === "error" || statusWord === "running"
      ? statusWord
      : !hasResponse
        ? "running"
        : errorLike
          ? "error"
          : "success";

  const summary =
    asString(resultRecord?.summary) ??
    asString(resultRecord?.message) ??
    (errorLike
      ? `Error: ${truncate(oneLine(describeValue(resultRecord?.error)) || "tool reported a failure", 150)}`
      : undefined) ??
    (hasResponse ? truncate(oneLine(prettyJson(response)), 160) : "Waiting for the tool result…");

  const parsed = ToolExecutionCardSchema.safeParse({
    toolId,
    status,
    summary,
    durationMs: asNumber(resultRecord?.durationMs) ?? asNumber(resultRecord?.duration_ms),
    outputJson:
      asString(resultRecord?.outputJson) ?? (hasResponse ? prettyJson(response) : undefined),
  });
  return parsed.success ? parsed.data : null;
}

function parseAutonomyStatus({ args, response }: ArtifactEnvelope): AutonomyStatusContent | null {
  const data = readRecord(response) ?? readRecord(args);
  if (!data) return null;

  const queue: Record<string, unknown> = isRecord(data.queue) ? data.queue : {};
  const loop: Record<string, unknown> = isRecord(data.loop) ? data.loop : {};
  const bridge: Record<string, unknown> = isRecord(data.bridge) ? data.bridge : {};

  const parsed = AutonomyStatusPanelSchema.safeParse({
    mode: data.mode === "armed" ? "armed" : "observe",
    pending: asNumber(data.pending) ?? asNumber(queue.pending) ?? 0,
    inFlight: asNumber(data.inFlight) ?? asNumber(queue.in_flight) ?? 0,
    unverified: asNumber(data.unverified) ?? asNumber(queue.unverified) ?? 0,
    done: asNumber(data.done) ?? asNumber(queue.done) ?? 0,
    loopRunning: asBoolean(data.loopRunning) ?? loop.running === true,
    ticks: asNumber(data.ticks) ?? asNumber(loop.ticks) ?? 0,
    maxInFlight: asNumber(data.maxInFlight) ?? asNumber(data.max_in_flight),
    intervalS: asNumber(data.intervalS) ?? asNumber(data.interval_s),
    bridgeConfigured: asBoolean(data.bridgeConfigured) ?? asBoolean(bridge.configured),
    bridgePaused: asBoolean(data.bridgePaused) ?? asBoolean(bridge.paused),
    ticketsCount: asNumber(data.ticketsCount) ?? asNumber(bridge.tickets),
  });
  return parsed.success ? parsed.data : null;
}

function parseSuperagentTicket({ args, response }: ArtifactEnvelope): SuperagentTicketContent | null {
  const data = readRecord(response) ?? readRecord(args);
  if (!data) return null;

  const ticket = isRecord(data.ticket) ? data.ticket : data;
  const parsed = SuperagentTicketCardSchema.safeParse({
    ticketId:
      asString(ticket.ticketId) ?? asString(ticket.ticket_id) ?? asString(ticket.id) ?? "unknown",
    title: asString(ticket.title) ?? "Untitled ticket",
    status: asString(ticket.status) ?? "queued",
    worker: asString(ticket.worker) ?? asString(ticket.assignee),
    summary: asString(ticket.summary) ?? asString(ticket.description),
    updatedAt: asString(ticket.updatedAt) ?? asString(ticket.updated_at),
  });
  return parsed.success ? parsed.data : null;
}

/** Reads an OpenUI program from a raw string or a `{ code, title, initialState }` object. */
function toProgram(value: unknown): OpenUIProgramContent | null {
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return null;
    if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
      const decoded = tryJson(trimmed);
      // Partial JSON while streaming is not a program yet.
      return decoded === undefined ? null : toProgram(decoded);
    }
    return { code: value };
  }
  if (isRecord(value)) {
    const code = asString(value.code) ?? asString(value.program) ?? asString(value.source);
    if (!code) return null;
    return {
      title: asString(value.title),
      code,
      initialState: isRecord(value.initialState) ? value.initialState : undefined,
    };
  }
  return null;
}

function parseOpenUIProgram({ args, response }: ArtifactEnvelope): OpenUIProgramContent | null {
  return toProgram(response) ?? toProgram(args);
}

// ── Shared views ──────────────────────────────────────────────────────────
// These are real components (they own any hooks); renderer `preview`/`actual`
// functions stay pure calls so hook order never depends on parsed content.

type PillTone = "signal" | "ok" | "warn" | "danger" | "muted";

function Pill({ tone = "muted", children }: { tone?: PillTone; children: ReactNode }) {
  return <span className={`sa-pill sa-pill-${tone}`}>{children}</span>;
}

function CardHeader({
  icon,
  title,
  subtitle,
  badges,
}: {
  icon: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  badges?: ReactNode;
}) {
  return (
    <div className="sa-card-head">
      <div className="sa-card-title-row">
        <span className="sa-icon-box">{icon}</span>
        <div>
          <div className="sa-card-title">{title}</div>
          {subtitle !== undefined && <div className="sa-card-sub">{subtitle}</div>}
        </div>
      </div>
      {badges !== undefined && <div className="sa-badges">{badges}</div>}
    </div>
  );
}

function StatGrid({ stats }: { stats: Array<{ label: string; value: ReactNode }> }) {
  return (
    <div className="sa-stats-grid">
      {stats.map((stat) => (
        <div className="sa-stat-box" key={stat.label}>
          <b>{stat.value}</b>
          <span>{stat.label}</span>
        </div>
      ))}
    </div>
  );
}

function OpenControl({
  controls,
  label,
  primary = false,
}: {
  controls: ArtifactRendererControls;
  label: string;
  primary?: boolean;
}) {
  return (
    <div className="sa-card-actions">
      <button
        type="button"
        className={`sa-btn ${primary ? "sa-btn-primary" : "sa-btn-ghost"}`}
        aria-pressed={controls.isActive}
        onClick={controls.isActive ? controls.close : controls.open}
      >
        {controls.isActive ? "Close panel" : label}
      </button>
      {controls.isStreaming && <Pill tone="warn">streaming</Pill>}
    </div>
  );
}

function CodeOutput({ value }: { value: string }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className="sa-code-block-wrap">
      <button
        type="button"
        className="sa-code-toggle"
        aria-expanded={expanded}
        onClick={() => setExpanded((open) => !open)}
      >
        <Code2 size={13} /> {expanded ? "Hide raw output" : "Inspect raw output"}
      </button>
      {expanded && <pre className="sa-code-pre">{value}</pre>}
    </div>
  );
}

function Stack({ children }: { children: ReactNode }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--sa-space-3)" }}>
      {children}
    </div>
  );
}

// ── Capability directory ─────────────────────────────────────────────────

function CapabilityDirectoryPreview({
  content,
  controls,
}: {
  content: CapabilityDirectoryContent;
  controls: ArtifactRendererControls;
}) {
  const extra = content.apps.length - 6;
  return (
    <div className="sa-card">
      <CardHeader
        icon={<Cpu size={15} />}
        title="Capability Directory"
        subtitle={`${content.totals.apps} apps · ${content.totals.unique} tools`}
        badges={<Pill tone="signal">{content.apps.length} shown</Pill>}
      />
      <div className="sa-triggers">
        {content.apps.slice(0, 6).map((app) => (
          <span className="sa-trigger-chip" key={app.name}>
            {app.name}
          </span>
        ))}
        {extra > 0 && <span className="sa-trigger-chip">+{extra}</span>}
      </div>
      <OpenControl controls={controls} label="Open directory" />
    </div>
  );
}

function CapabilityDirectoryView({ content }: { content: CapabilityDirectoryContent }) {
  return (
    <Stack>
      <div className="sa-card">
        <CardHeader
          icon={<Cpu size={15} />}
          title="Capability Directory"
          subtitle={`${content.totals.apps} apps · ${content.totals.unique} tools`}
          badges={<Pill tone="signal">catalog</Pill>}
        />
        <StatGrid
          stats={[
            { label: "Apps", value: content.totals.apps },
            { label: "Tools", value: content.totals.unique },
            { label: "Entries", value: content.totals.entries },
          ]}
        />
        {content.generatedAt && (
          <div className="sa-meta-row">
            <span className="sa-mono-label">generated: {content.generatedAt}</span>
          </div>
        )}
      </div>

      {content.apps.map((app, index) => (
        <div className="sa-card" key={`${app.name}-${index}`}>
          <CardHeader
            icon={<Cpu size={15} />}
            title={app.name}
            subtitle={app.domain}
            badges={
              <>
                <Pill tone="signal">{app.toolCount} tools</Pill>
                <Pill tone={app.wired === false ? "warn" : "ok"}>
                  {app.wired === false ? "offline" : "wired"}
                </Pill>
              </>
            }
          />
          {app.description && <p className="sa-card-desc">{app.description}</p>}
          <div className="sa-meta-row">
            <span className="sa-mono-label">
              entry: <code>{app.firstTool}</code>
            </span>
          </div>
          {app.triggers && app.triggers.length > 0 && (
            <div className="sa-triggers">
              {app.triggers.slice(0, 5).map((trigger) => (
                <span className="sa-trigger-chip" key={trigger}>
                  {trigger}
                </span>
              ))}
            </div>
          )}
        </div>
      ))}
    </Stack>
  );
}

// ── Tool execution ───────────────────────────────────────────────────────

const EXECUTION_TONE: Record<ToolExecutionContent["status"], PillTone> = {
  success: "ok",
  error: "danger",
  running: "warn",
};

function ExecutionHeader({ content }: { content: ToolExecutionContent }) {
  return (
    <CardHeader
      icon={content.status === "error" ? <AlertTriangle size={15} /> : <CheckCircle2 size={15} />}
      title={<span className="sa-mono">{content.toolId}</span>}
      subtitle={content.summary}
      badges={
        <>
          {typeof content.durationMs === "number" && (
            <Pill tone="muted">
              <Clock size={11} /> {content.durationMs}ms
            </Pill>
          )}
          <Pill tone={EXECUTION_TONE[content.status]}>{content.status}</Pill>
        </>
      }
    />
  );
}

function ToolExecutionPreview({
  content,
  controls,
}: {
  content: ToolExecutionContent;
  controls: ArtifactRendererControls;
}) {
  return (
    <div className="sa-card">
      <ExecutionHeader content={content} />
      <OpenControl controls={controls} label="Open execution" />
    </div>
  );
}

function ToolExecutionView({ content }: { content: ToolExecutionContent }) {
  return (
    <div className="sa-card">
      <ExecutionHeader content={content} />
      {content.outputJson ? (
        <CodeOutput value={content.outputJson} />
      ) : (
        <div className="sa-inline-note">No output captured for this execution.</div>
      )}
    </div>
  );
}

// ── Autonomy status ──────────────────────────────────────────────────────

function AutonomyHeader({ content }: { content: AutonomyStatusContent }) {
  const armed = content.mode === "armed";
  return (
    <CardHeader
      icon={armed ? <ShieldAlert size={15} /> : <Shield size={15} />}
      title="Autonomy & Superagent Gate"
      subtitle={armed ? "ARMED — submits allowed with confirm" : "OBSERVE — safe dry-run mode"}
      badges={
        <>
          <Pill tone={armed ? "warn" : "signal"}>{content.mode.toUpperCase()}</Pill>
          <Pill tone={content.loopRunning ? "ok" : "muted"}>
            <Activity size={11} /> {content.loopRunning ? "loop active" : "loop idle"}
          </Pill>
        </>
      }
    />
  );
}

function AutonomyPreview({
  content,
  controls,
}: {
  content: AutonomyStatusContent;
  controls: ArtifactRendererControls;
}) {
  return (
    <div className="sa-card">
      <AutonomyHeader content={content} />
      <StatGrid
        stats={[
          { label: "Pending", value: content.pending },
          { label: "In Flight", value: content.inFlight },
          { label: "Unverified", value: content.unverified },
          { label: "Done", value: content.done },
        ]}
      />
      <OpenControl controls={controls} label="Open gate" />
    </div>
  );
}

function AutonomyView({ content }: { content: AutonomyStatusContent }) {
  return (
    <div className="sa-card">
      <AutonomyHeader content={content} />
      <StatGrid
        stats={[
          { label: "Pending", value: content.pending },
          { label: "In Flight", value: content.inFlight },
          { label: "Unverified", value: content.unverified },
          { label: "Done", value: content.done },
        ]}
      />
      <div className="sa-meta-row">
        <span className="sa-mono-label">ticks: {content.ticks}</span>
        {typeof content.maxInFlight === "number" && (
          <span className="sa-mono-label">max_in_flight: {content.maxInFlight}</span>
        )}
        {typeof content.intervalS === "number" && (
          <span className="sa-mono-label">interval: {content.intervalS}s</span>
        )}
        <span className="sa-mono-label">
          bridge:{" "}
          {content.bridgeConfigured
            ? content.bridgePaused
              ? "paused"
              : "ready"
            : "unconfigured"}
        </span>
        {typeof content.ticketsCount === "number" && (
          <span className="sa-mono-label">tickets: {content.ticketsCount}</span>
        )}
      </div>
    </div>
  );
}

// ── Superagent ticket ────────────────────────────────────────────────────

function TicketPreview({
  content,
  controls,
}: {
  content: SuperagentTicketContent;
  controls: ArtifactRendererControls;
}) {
  const tone = ticketTone(content.status);
  return (
    <div className="sa-card" style={{ gap: "var(--sa-space-2)" }}>
      <CardHeader
        icon={<Bot size={15} />}
        title={content.title}
        subtitle={`#${content.ticketId}`}
        badges={<span className={`sa-pill ${tone.pill}`}>{content.status}</span>}
      />
      {content.summary && (
        <p className="sa-card-desc" style={{ margin: 0 }}>
          {content.summary}
        </p>
      )}
      <OpenControl controls={controls} label="Open ticket" />
    </div>
  );
}

function TicketView({ content }: { content: SuperagentTicketContent }) {
  return <SuperagentTicketCardView {...content} />;
}

// ── OpenUI program ──────────────────────────────────────────────────────

/** Fired on `window` when a component inside a program artifact triggers an action. */
export const OPENUI_ARTIFACT_ACTION_EVENT = "sa:openui-artifact-action";

function dispatchProgramAction(event: LibraryActionEvent<typeof library>): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<LibraryActionEvent<typeof library>>(OPENUI_ARTIFACT_ACTION_EVENT, {
      detail: event,
    }),
  );
}

/** Subscribe to actions triggered by rendered program artifacts. Returns an unsubscribe. */
export function onOpenUIArtifactAction(
  handler: (event: LibraryActionEvent<typeof library>) => void,
): () => void {
  if (typeof window === "undefined") return () => {};
  const listener = (event: Event) => {
    handler((event as CustomEvent<LibraryActionEvent<typeof library>>).detail);
  };
  window.addEventListener(OPENUI_ARTIFACT_ACTION_EVENT, listener);
  return () => window.removeEventListener(OPENUI_ARTIFACT_ACTION_EVENT, listener);
}

function ProgramPreview({
  content,
  controls,
}: {
  content: OpenUIProgramContent;
  controls: ArtifactRendererControls;
}) {
  const lines = content.code.split("\n").length;
  return (
    <div className="sa-card">
      <CardHeader
        icon={<Code2 size={15} />}
        title={content.title ?? "OpenUI program"}
        subtitle={`${lines} lines · generated UI`}
        badges={<Pill tone="signal">openui</Pill>}
      />
      <pre className="sa-code-pre" style={{ maxHeight: 120 }}>
        {content.code}
      </pre>
      <OpenControl controls={controls} label="Open app" primary />
    </div>
  );
}

function ProgramView({ content }: { content: OpenUIProgramContent }) {
  return (
    <Stack>
      {content.title && <div className="sa-card-sub">{content.title}</div>}
      <div className="sa-card">
        <Renderer
          response={content.code}
          library={library}
          initialState={content.initialState}
          onAction={dispatchProgramAction}
        />
      </div>
    </Stack>
  );
}

// ── Renderers ────────────────────────────────────────────────────────────

/** `load_capability_skill` output -> capability directory artifact. */
export const capabilityDirectoryRenderer = defineArtifactRenderer({
  type: ARTIFACT_TYPES.capabilityDirectory,
  toolName: ARTIFACT_TOOL_NAMES.capabilityDirectory,
  label: "Capability Directory",
  icon: <Cpu size={16} />,
  parser: ({ args, response }, { isStreaming }) => {
    const content = parseCapabilityDirectory({ args, response });
    if (!content) return null;
    return {
      props: content,
      meta:
        isStreaming || response == null
          ? null
          : metaFor(
              ARTIFACT_TYPES.capabilityDirectory,
              "capability-directory",
              `${content.totals.apps} capability apps`,
              content,
            ),
    };
  },
  preview: (content, controls) => (
    <CapabilityDirectoryPreview content={content} controls={controls} />
  ),
  actual: (content) => <CapabilityDirectoryView content={content} />,
});

/** `codemode_execute` output -> typed execution record. */
export const toolExecutionRenderer = defineArtifactRenderer({
  type: ARTIFACT_TYPES.toolExecution,
  toolName: ARTIFACT_TOOL_NAMES.toolExecution,
  label: "Tool Execution",
  icon: <Terminal size={16} />,
  parser: ({ args, response }, { isStreaming }) => {
    const content = parseToolExecution({ args, response }, isStreaming);
    if (!content) return null;
    return {
      props: content,
      meta:
        isStreaming || response == null
          ? null
          : metaFor(
              ARTIFACT_TYPES.toolExecution,
              `execution:${content.toolId}:${revisionOf(args)}`,
              `${content.toolId} · ${content.status}`,
              content,
            ),
    };
  },
  preview: (content, controls) => <ToolExecutionPreview content={content} controls={controls} />,
  actual: (content) => <ToolExecutionView content={content} />,
});

/** Autonomy/superagent snapshot -> gate panel artifact. */
export const autonomyStatusRenderer = defineArtifactRenderer({
  type: ARTIFACT_TYPES.autonomyStatus,
  toolName: ARTIFACT_TOOL_NAMES.autonomyStatus,
  label: "Autonomy Gate",
  icon: <Shield size={16} />,
  parser: ({ args, response }, { isStreaming }) => {
    const content = parseAutonomyStatus({ args, response });
    if (!content) return null;
    return {
      props: content,
      meta:
        isStreaming || response == null
          ? null
          : metaFor(
              ARTIFACT_TYPES.autonomyStatus,
              "autonomy-status",
              `Autonomy · ${content.mode}`,
              content,
            ),
    };
  },
  preview: (content, controls) => <AutonomyPreview content={content} controls={controls} />,
  actual: (content) => <AutonomyView content={content} />,
});

/** Superagent ticket -> ticket card artifact. */
export const superagentTicketRenderer = defineArtifactRenderer({
  type: ARTIFACT_TYPES.superagentTicket,
  toolName: ARTIFACT_TOOL_NAMES.superagentTicket,
  label: "Superagent Ticket",
  icon: <Bot size={16} />,
  parser: ({ args, response }, { isStreaming }) => {
    const content = parseSuperagentTicket({ args, response });
    if (!content) return null;
    return {
      props: content,
      meta:
        isStreaming || response == null
          ? null
          : metaFor(
              ARTIFACT_TYPES.superagentTicket,
              `superagent-ticket:${content.ticketId}`,
              `Ticket ${content.ticketId}: ${content.title}`,
              content,
            ),
    };
  },
  preview: (content, controls) => <TicketPreview content={content} controls={controls} />,
  actual: (content) => <TicketView content={content} />,
});

/** Saved OpenUI Lang program -> re-rendered app artifact. */
export const openuiProgramRenderer = defineArtifactRenderer({
  type: ARTIFACT_TYPES.openuiProgram,
  toolName: ARTIFACT_TOOL_NAMES.openuiProgram,
  label: "App",
  icon: <Code2 size={16} />,
  parser: ({ args, response }, { isStreaming }) => {
    const content = parseOpenUIProgram({ args, response });
    if (!content) return null;
    return {
      props: content,
      meta:
        isStreaming || response == null
          ? null
          : metaFor(
              ARTIFACT_TYPES.openuiProgram,
              `openui-program:${
                content.title ?? revisionOf(content.code.split("\n")[0] ?? content.code)
              }`,
              content.title ?? "OpenUI program",
              content,
            ),
    };
  },
  preview: (content, controls) => <ProgramPreview content={content} controls={controls} />,
  actual: (content) => <ProgramView content={content} />,
});

// ── Categories + ready-to-mount props ────────────────────────────────────

/**
 * One declaration per artifact family. `defineArtifactCategories` flattens the
 * renderers (deduplicated by identity) and derives one `ArtifactCategory` per
 * group, with `filter.type` collected from its renderers.
 */
export const appArtifactRegistry = defineArtifactCategories([
  {
    name: "Capabilities",
    renderers: [capabilityDirectoryRenderer],
    icon: <Cpu size={16} />,
  },
  {
    name: "Executions",
    renderers: [toolExecutionRenderer],
    icon: <Terminal size={16} />,
  },
  {
    name: "Autonomy",
    renderers: [autonomyStatusRenderer],
    icon: <Shield size={16} />,
  },
  {
    name: "Tickets",
    renderers: [superagentTicketRenderer],
    icon: <Bot size={16} />,
  },
  {
    name: "Apps",
    renderers: [openuiProgramRenderer],
    icon: <Code2 size={16} />,
  },
]);

/**
 * Stable props for `<AgentInterface {...appArtifactRegistry} />`.
 *
 * Built once at module load: the SDK captures the registry at provider mount
 * and ignores later identity changes (with a dev warning), so never rebuild it
 * per render.
 */
export const { artifactRenderers, artifactCategories } = appArtifactRegistry;

// ── Registry / view-id helpers ───────────────────────────────────────────

type ArtifactRegistry = NonNullable<ReturnType<typeof useArtifactRendererRegistry>>;

export interface AppArtifactRegistry {
  /** Raw SDK registry, or null when the provider got no renderers. */
  registry: ArtifactRegistry | null;
  /** Renderer matched by tool name (tool-call path). */
  rendererForTool: (toolName: string) => ArtifactRendererConfig<unknown> | null;
  /** Renderer matched by artifact type (storage path). */
  rendererForType: (type: AppArtifactType) => ArtifactRendererConfig<unknown> | null;
}

/**
 * Typed access to the artifact registry for custom dispatching. Wraps
 * `useArtifactRendererRegistry` and `lookupArtifactRenderer`, and adds the
 * type-based lookup the artifact browser uses.
 */
export function useAppArtifactRegistry(): AppArtifactRegistry {
  const registry = useArtifactRendererRegistry();
  return useMemo(
    () => ({
      registry,
      rendererForTool: (toolName) => (registry ? lookupArtifactRenderer(registry, toolName) : null),
      rendererForType: (type) => registry?.byType.get(type) ?? null,
    }),
    [registry],
  );
}

export { artifactViewId, parseArtifactViewId };

/** The detailed-view id for a registered artifact `meta` entry. */
export function artifactViewIdFor(meta: { id: string; version: number }): string {
  return artifactViewId(meta.id, meta.version);
}

/** Inverse of {@link artifactViewIdFor}; null when the id is not an artifact view id. */
export function artifactViewTarget(viewId: string): { id: string; version: number } | null {
  return parseArtifactViewId(viewId);
}

/** True when the detailed-view id belongs to the given artifact id (any version). */
export function isArtifactViewOf(viewId: string, id: string): boolean {
  return parseArtifactViewId(viewId)?.id === id;
}
