import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

// The Electron shell sets SUPER_ANYTHING_ROOT to the user's checkout; `npm run dev` runs from ui/.
const REPO_ROOT = process.env.SUPER_ANYTHING_ROOT
  ? resolve(process.env.SUPER_ANYTHING_ROOT)
  : resolve(process.cwd(), "..");
const CODEMODE_CORE_PATH = resolve(REPO_ROOT, ".mcp-cli-bridge/codemode/core.mjs");
const CAPABILITY_MAP_PATH = resolve(REPO_ROOT, ".mcp-cli-bridge/capability-map.json");
const SKILLS_DIR = resolve(REPO_ROOT, ".dsh-standalone/home/skills");
const AUTONOMY_STATE_PATH = resolve(REPO_ROOT, "repos/autonomy-anything/src/state.mjs");
const AUTONOMY_LOOP_PATH = resolve(REPO_ROOT, "repos/autonomy-anything/src/loop.mjs");
const AUTONOMY_BRIDGE_PATH = resolve(REPO_ROOT, "repos/autonomy-anything/src/bridge.mjs");

interface CodemodeModule {
  dispatch: (name: string, args: Record<string, unknown>) => Promise<unknown>;
  TOOLS: Array<{ name: string; description: string; inputSchema: unknown }>;
}

let codemodePromise: Promise<CodemodeModule> | null = null;

async function getCodemode(): Promise<CodemodeModule> {
  if (!codemodePromise) {
    const url = pathToFileURL(CODEMODE_CORE_PATH).href;
    codemodePromise = import(/* webpackIgnore: true */ url) as Promise<CodemodeModule>;
  }
  return codemodePromise;
}

export interface CapabilityAppSummary {
  name: string;
  upstream: string;
  domain: string;
  skill: string;
  wired: boolean;
  when_to_use: string;
  when_not?: string;
  entry_tools: Array<{ name: string; description: string }>;
  toolCount: number;
  triggers: string[];
}

export interface CapabilityMapData {
  generatedAt?: string;
  totals: { entries: number; unique: number; apps: number };
  apps: Record<
    string,
    {
      upstream?: string;
      domain?: string;
      skill?: string;
      wired?: boolean;
      when_to_use?: string;
      when_not?: string;
      entry_tools?: Array<{ name: string; description: string }>;
      tools?: Array<{ name: string; description?: string } | string>;
      playbook?: { triggers?: string[] };
      notes?: string[];
    }
  >;
}

export function readCapabilityMap(): CapabilityMapData {
  if (!existsSync(CAPABILITY_MAP_PATH)) {
    return { totals: { entries: 0, unique: 0, apps: 0 }, apps: {} };
  }
  return JSON.parse(readFileSync(CAPABILITY_MAP_PATH, "utf8")) as CapabilityMapData;
}

export function listCapabilities(): {
  totals: { entries: number; unique: number; apps: number };
  apps: CapabilityAppSummary[];
} {
  const map = readCapabilityMap();
  const apps: CapabilityAppSummary[] = Object.entries(map.apps || {}).map(([name, info]) => ({
    name,
    upstream: info.upstream || name,
    domain: info.domain || "general",
    skill: info.skill || `cap-${name}`,
    wired: info.wired !== false,
    when_to_use: info.when_to_use || "",
    when_not: info.when_not,
    entry_tools: info.entry_tools || [],
    toolCount: Array.isArray(info.tools) ? info.tools.length : (info.entry_tools?.length ?? 0),
    triggers: info.playbook?.triggers || [],
  }));
  return { totals: map.totals, apps };
}

export function getCapabilitySkill(appOrSkill: string): {
  skill: string;
  found: boolean;
  content: string;
  appSummary?: CapabilityAppSummary;
} {
  const normalized = appOrSkill.trim().toLowerCase();
  const candidates = [
    normalized.startsWith("cap-") ? normalized : `cap-${normalized}`,
    normalized,
  ];

  for (const name of candidates) {
    const file = resolve(SKILLS_DIR, name, "SKILL.md");
    if (existsSync(file)) {
      const { apps } = listCapabilities();
      const appSummary = apps.find(
        (a) => a.name.toLowerCase() === normalized || a.skill.toLowerCase() === name,
      );
      return {
        skill: name,
        found: true,
        content: readFileSync(file, "utf8"),
        appSummary,
      };
    }
  }

  return {
    skill: candidates[0],
    found: false,
    content: `Skill "${appOrSkill}" not found. Available apps: ${listCapabilities()
      .apps.map((a) => a.name)
      .join(", ")}`,
  };
}

export async function searchTools(query: string, limit = 12): Promise<unknown> {
  const cm = await getCodemode();
  const live = (await cm.dispatch("search", { query, limit })) as
    | Array<unknown>
    | { tools?: Array<unknown>; results?: Array<unknown> };

  const liveCount = Array.isArray(live)
    ? live.length
    : Array.isArray(live?.results)
      ? live.results.length
      : Array.isArray(live?.tools)
        ? live.tools.length
        : 0;

  if (liveCount > 0) {
    return live;
  }

  // Fallback to capability-map.json when .catalog.json has not been generated yet on this machine
  const q = query.trim().toLowerCase();
  const map = readCapabilityMap();
  const matches: Array<{ id: string; app: string; domain: string; description: string }> = [];

  for (const [appName, appInfo] of Object.entries(map.apps || {})) {
    const upstream = appInfo.upstream || appName;
    const domain = appInfo.domain || "";
    const tools = appInfo.tools || appInfo.entry_tools || [];
    for (const t of tools) {
      const toolName = typeof t === "string" ? t : t.name;
      const desc = typeof t === "string" ? "" : t.description || "";
      const hay = `${appName} ${upstream} ${domain} ${toolName} ${desc}`.toLowerCase();
      if (!q || q.split(/\s+/).every((tok) => hay.includes(tok))) {
        matches.push({
          id: `${upstream}.${toolName}`,
          app: appName,
          domain,
          description: desc,
        });
        if (matches.length >= limit) break;
      }
    }
    if (matches.length >= limit) break;
  }

  return {
    source: "capability-map-fallback",
    note: "Live .catalog.json is empty on this checkout; showing matches from capability-map.json. Run codemode_refresh or execute directly.",
    matches,
  };
}

export async function describeTool(tool: string): Promise<unknown> {
  const cm = await getCodemode();
  return cm.dispatch("describe", { tool });
}

export async function executeCode(code: string, timeout_ms?: number): Promise<unknown> {
  const cm = await getCodemode();
  return cm.dispatch("execute", { code, ...(timeout_ms ? { timeout_ms } : {}) });
}

export async function refreshCatalog(): Promise<unknown> {
  const cm = await getCodemode();
  return cm.dispatch("refresh", {});
}

export async function getGatewayStatus(): Promise<unknown> {
  const cm = await getCodemode();
  return cm.dispatch("status", {});
}

export interface AutonomySnapshot {
  mode: "observe" | "armed";
  max_in_flight: number;
  interval_s: number;
  queue: {
    total: number;
    pending: number;
    in_flight: number;
    unverified: number;
    done: number;
    failed: number;
  };
  loop: {
    running: boolean;
    halted?: boolean;
    haltReason?: string | null;
    ticks: number;
    lastTickAt?: string | null;
  };
  bridge: {
    configured: boolean;
    paused?: boolean;
    evalMode?: string | boolean;
    tickets?: number;
    error?: string;
  };
}

interface AutonomyStateMod {
  loadConfig: () => { mode: "observe" | "armed"; max_in_flight: number; interval_s: number };
  saveConfig: (cfg: Record<string, unknown>) => {
    mode: "observe" | "armed";
    max_in_flight: number;
    interval_s: number;
  };
  queueStats: () => AutonomySnapshot["queue"];
  addGoal: (goal: { text: string; title?: string }) => unknown;
  appendArmLog: (entry: Record<string, unknown>) => void;
}

interface AutonomyLoopMod {
  loopStatus: () => AutonomySnapshot["loop"];
  tick: () => Promise<unknown>;
  start: () => unknown;
  stop: () => unknown;
}

interface AutonomyBridgeMod {
  configured: () => boolean;
  orchestratorState: () => Promise<{ paused?: boolean; evalMode?: string | boolean; tickets?: number }>;
}

async function getAutonomyMods(): Promise<{
  state: AutonomyStateMod;
  loop: AutonomyLoopMod;
  bridge: AutonomyBridgeMod;
}> {
  const [state, loop, bridge] = await Promise.all([
    import(/* webpackIgnore: true */ pathToFileURL(AUTONOMY_STATE_PATH).href) as Promise<AutonomyStateMod>,
    import(/* webpackIgnore: true */ pathToFileURL(AUTONOMY_LOOP_PATH).href) as Promise<AutonomyLoopMod>,
    import(/* webpackIgnore: true */ pathToFileURL(AUTONOMY_BRIDGE_PATH).href) as Promise<AutonomyBridgeMod>,
  ]);
  return { state, loop, bridge };
}

export async function getAutonomySnapshot(): Promise<AutonomySnapshot> {
  const { state, loop, bridge } = await getAutonomyMods();
  const config = state.loadConfig();
  const out: AutonomySnapshot = {
    mode: config.mode,
    max_in_flight: config.max_in_flight,
    interval_s: config.interval_s,
    queue: state.queueStats(),
    loop: loop.loopStatus(),
    bridge: { configured: bridge.configured() },
  };
  if (!bridge.configured()) {
    out.bridge.error = "SUPERAGENT_BRIDGE_TOKEN not set";
  } else {
    try {
      const orch = await bridge.orchestratorState();
      out.bridge = { configured: true, ...orch };
    } catch (err) {
      out.bridge.error = err instanceof Error ? err.message : String(err);
    }
  }
  return out;
}

export async function updateAutonomyAction(action: {
  type: "set_mode" | "add_goal" | "tick" | "start_loop" | "stop_loop";
  mode?: "observe" | "armed";
  text?: string;
  title?: string;
}): Promise<{ snapshot: AutonomySnapshot; result?: unknown }> {
  const { state, loop } = await getAutonomyMods();
  let result: unknown = null;

  if (action.type === "set_mode" && action.mode) {
    const cfg = state.loadConfig();
    const next = state.saveConfig({ ...cfg, mode: action.mode });
    state.appendArmLog({
      at: new Date().toISOString(),
      actor: "openui-studio",
      source: "ui-control",
      mode: action.mode,
    });
    result = next;
  } else if (action.type === "add_goal" && action.text) {
    result = state.addGoal({ text: action.text, title: action.title });
  } else if (action.type === "tick") {
    result = await loop.tick();
  } else if (action.type === "start_loop") {
    result = loop.start();
  } else if (action.type === "stop_loop") {
    result = loop.stop();
  }

  return { snapshot: await getAutonomySnapshot(), result };
}

// ---------------------------------------------------------------------------
// Superagent bridge (the dsh-superagent loopback HTTP bridge on 127.0.0.1)
// ---------------------------------------------------------------------------
// The token stays server-side: it comes from the environment or the codemode
// upstream manifest and is never returned by these helpers or the API routes.

const SUPERAGENT_BRIDGE_URL = (process.env.SUPERAGENT_BRIDGE_URL || "http://127.0.0.1:9401").replace(/\/+$/, "");
const SUPERAGENT_UPSTREAMS_PATH = resolve(REPO_ROOT, ".mcp-cli-bridge/codemode/upstreams.json");
const SUPERAGENT_ENV_FILE_PATH = resolve(REPO_ROOT, ".mcp-cli-bridge/codemode/.env");
const SUPERAGENT_TIMEOUT_MS = 15_000;
const MAX_SUPERAGENT_ERROR_LENGTH = 500;

export interface SuperagentTool {
  name: string;
  description: string;
  parameters: Record<string, unknown>;
}

export interface SuperagentWorkInput {
  title?: string;
  text: string;
}

export interface SuperagentWorkResult {
  ticketId: string;
}

/** Compact view of the orchestrator settings the bridge reports through `orchestrator_read settings`. */
export interface SuperagentStatus {
  paused: boolean;
  evalMode: string;
  revision: number;
  eval: { revision: number; value: Record<string, unknown> } | null;
  executor: Record<string, unknown> | null;
  policy: {
    rules: Array<{ id: string; name: string; enabled: boolean }>;
    allowed: Record<string, number>;
  };
  sources: Array<{ id: string; kind: string; enabled: boolean; installed: boolean }>;
}

/** A failed bridge request: `status` is the bridge's HTTP status when it answered. */
export class SuperagentBridgeError extends Error {
  readonly status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = "SuperagentBridgeError";
    this.status = status;
  }
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

let cachedSuperagentToken: string | null = null;

/**
 * The bridge bearer token: the environment first, then the codemode gateway's git-ignored
 * env file, then a literal still in the upstream manifest. The manifest normally holds only a
 * `${SUPERAGENT_BRIDGE_TOKEN}` reference, which is not a token.
 */
function superagentToken(): string {
  const fromEnv = process.env.SUPERAGENT_BRIDGE_TOKEN;
  if (fromEnv) return fromEnv;
  if (cachedSuperagentToken !== null) return cachedSuperagentToken;
  const fromFile = envFileValue(SUPERAGENT_ENV_FILE_PATH, "SUPERAGENT_BRIDGE_TOKEN");
  if (fromFile) {
    cachedSuperagentToken = fromFile;
    return fromFile;
  }
  try {
    const manifest = JSON.parse(readFileSync(SUPERAGENT_UPSTREAMS_PATH, "utf8")) as {
      servers?: Record<string, { env?: Record<string, unknown> }>;
    };
    const token = manifest.servers?.superagent?.env?.SUPERAGENT_BRIDGE_TOKEN;
    if (typeof token === "string" && token.length > 0 && !token.includes("${")) {
      cachedSuperagentToken = token;
      return token;
    }
  } catch {
    // The manifest is optional; without it the environment variable is the only source.
  }
  return "";
}

/** One KEY=value from an env file (optional `export` and quotes), or "" when absent. */
function envFileValue(path: string, key: string): string {
  let text: string;
  try {
    text = readFileSync(path, "utf8");
  } catch {
    return "";
  }
  let value = "";
  for (const line of text.split(/\r?\n/)) {
    const m = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (m && m[1] === key) value = m[2];
  }
  if (value.length >= 2 && (value[0] === '"' || value[0] === "'") && value.endsWith(value[0])) value = value.slice(1, -1);
  return value;
}

export function superagentBridgeConfigured(): boolean {
  return superagentToken().length > 0;
}

/** One bridge request with a bounded timeout and JSON error mapping. */
async function superagentRequest<T>(
  path: string,
  init: { method?: "GET" | "POST"; body?: unknown } = {},
): Promise<T> {
  const token = superagentToken();
  if (!token) {
    throw new SuperagentBridgeError(
      "SUPERAGENT_BRIDGE_TOKEN is not configured (set it in the environment or in .mcp-cli-bridge/codemode/.env)",
    );
  }

  let response: Response;
  try {
    response = await fetch(`${SUPERAGENT_BRIDGE_URL}${path}`, {
      method: init.method ?? "GET",
      headers: {
        authorization: `Bearer ${token}`,
        ...(init.body === undefined ? {} : { "content-type": "application/json" }),
      },
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
      signal: AbortSignal.timeout(SUPERAGENT_TIMEOUT_MS),
      cache: "no-store",
    });
  } catch (error) {
    const name = error instanceof Error ? error.name : "";
    if (name === "TimeoutError" || name === "AbortError") {
      throw new SuperagentBridgeError(
        `The Superagent bridge at ${SUPERAGENT_BRIDGE_URL} did not answer within ${SUPERAGENT_TIMEOUT_MS / 1000} seconds`,
      );
    }
    const code =
      error instanceof Error && error.cause instanceof Error
        ? ((error.cause as NodeJS.ErrnoException).code ?? "")
        : "";
    throw new SuperagentBridgeError(
      `The Superagent bridge is not reachable at ${SUPERAGENT_BRIDGE_URL}${code ? ` (${code})` : ""}. Start dsh-superagent and retry.`,
    );
  }

  const raw = await response.text();
  let payload: unknown = null;
  if (raw) {
    try {
      payload = JSON.parse(raw) as unknown;
    } catch {
      payload = null;
    }
  }
  const record = isPlainObject(payload) ? payload : {};
  if (!response.ok || record.ok === false) {
    const message =
      typeof record.error === "string" && record.error.length > 0
        ? record.error
        : `The Superagent bridge returned HTTP ${response.status}`;
    throw new SuperagentBridgeError(message, response.status);
  }
  return payload as T;
}

/** The tools the bridge advertises for the main Session. */
export async function superagentTools(): Promise<SuperagentTool[]> {
  const payload = await superagentRequest<{ tools?: unknown }>("/tools");
  const entries = Array.isArray(payload?.tools) ? payload.tools : [];
  const seen = new Set<string>();
  const tools: SuperagentTool[] = [];
  for (const entry of entries) {
    const item = typeof entry === "string" ? { name: entry } : entry;
    if (!isPlainObject(item) || typeof item.name !== "string" || item.name.length === 0) continue;
    if (seen.has(item.name)) continue;
    seen.add(item.name);
    tools.push({
      name: item.name,
      description: typeof item.description === "string" ? item.description : "",
      parameters: isPlainObject(item.parameters) ? item.parameters : { type: "object", properties: {} },
    });
  }
  return tools;
}

/** Run one tool in the main Session's scope through POST /call. */
export async function superagentCall<T = unknown>(
  tool: string,
  args: Record<string, unknown> = {},
): Promise<T> {
  if (typeof tool !== "string" || tool.trim().length === 0) {
    throw new SuperagentBridgeError("tool must be a non-empty string");
  }
  if (!isPlainObject(args)) {
    throw new SuperagentBridgeError("args must be a JSON object");
  }
  const payload = await superagentRequest<{ value?: unknown }>("/call", {
    method: "POST",
    body: { name: tool.trim(), args },
  });
  return (payload?.value ?? null) as T;
}

/** Start local work through POST /work, as the panel's form does. */
export async function superagentWork(input: SuperagentWorkInput): Promise<SuperagentWorkResult> {
  if (!input || typeof input.text !== "string" || input.text.trim().length === 0) {
    throw new SuperagentBridgeError("text must be a non-empty string");
  }
  const payload = await superagentRequest<{ value?: unknown }>("/work", {
    method: "POST",
    body: {
      ...(input.title ? { title: input.title } : {}),
      text: input.text,
    },
  });
  const value = payload?.value;
  if (!isPlainObject(value) || typeof value.ticketId !== "string") {
    throw new SuperagentBridgeError("The Superagent bridge returned no ticket id for the submitted work");
  }
  return { ticketId: value.ticketId };
}

/** Read and shape the orchestrator settings into a compact status object. */
export async function superagentStatus(): Promise<SuperagentStatus> {
  const raw = await superagentCall<unknown>("orchestrator_read", { resource: "settings" });
  const record = isPlainObject(raw) ? raw : {};
  const pause = isPlainObject(record.pause) ? record.pause : {};
  const pauseValue = isPlainObject(pause.value) ? pause.value : {};
  const evalBlock = isPlainObject(record.eval) ? record.eval : null;
  const evalValue = evalBlock && isPlainObject(evalBlock.value) ? evalBlock.value : {};
  const policy = isPlainObject(record.policy) ? record.policy : {};

  const rules = Array.isArray(policy.rules)
    ? policy.rules.flatMap((item) => {
        if (!isPlainObject(item) || typeof item.id !== "string") return [];
        return [{
          id: item.id,
          name: typeof item.name === "string" ? item.name : item.id,
          enabled: item.enabled !== false,
        }];
      })
    : [];
  const allowed: Record<string, number> = {};
  if (isPlainObject(policy.allowed)) {
    for (const [key, value] of Object.entries(policy.allowed)) {
      if (typeof value === "number") allowed[key] = value;
    }
  }
  const sources = Array.isArray(record.sources)
    ? record.sources.flatMap((item) => {
        if (!isPlainObject(item) || typeof item.id !== "string") return [];
        return [{
          id: item.id,
          kind: typeof item.kind === "string" ? item.kind : "",
          enabled: item.enabled === true,
          installed: item.installed === true,
        }];
      })
    : [];

  return {
    paused: pauseValue.paused === true,
    evalMode: typeof evalValue.mode === "string" ? evalValue.mode : "unknown",
    revision: typeof record.revision === "number" ? record.revision : 0,
    eval: evalBlock
      ? {
          revision: typeof evalBlock.revision === "number" ? evalBlock.revision : 0,
          value: evalValue,
        }
      : null,
    executor:
      isPlainObject(record.executor) && isPlainObject(record.executor.value)
        ? record.executor.value
        : null,
    policy: { rules, allowed },
    sources,
  };
}

/** Strips the bridge token and absolute filesystem paths from text bound for a client. */
export function redactSuperagentText(input: string): string {
  let text = input;
  const token = superagentToken();
  if (token) text = text.split(token).join("<redacted>");
  const roots = [REPO_ROOT, process.cwd(), resolve(process.cwd(), "..")]
    .filter((root, index, all) => root && root !== "/" && all.indexOf(root) === index)
    .sort((a, b) => b.length - a.length);
  for (const root of roots) text = text.split(root).join("<path>");
  text = text.replace(/\/(?:home|root|Users|tmp|var|opt|srv|mnt|private)\/[^\s"'`),;]*/g, "<path>");
  text = text.replace(/[A-Za-z]:\\[^\s"'`),;]*/g, "<path>");
  return text;
}

export function sanitizeSuperagentError(error: unknown): string {
  const message = redactSuperagentText(error instanceof Error ? error.message : String(error));
  return message.length > MAX_SUPERAGENT_ERROR_LENGTH
    ? `${message.slice(0, MAX_SUPERAGENT_ERROR_LENGTH)}…`
    : message;
}
