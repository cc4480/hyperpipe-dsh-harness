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
