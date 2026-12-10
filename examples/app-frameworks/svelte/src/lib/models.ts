// Single source of truth for every model lane the app can talk to.
// Shared by the client (picker, badges, status) and the server (prompting,
// sampling, fallback). Keep it free of server-only imports.

export type ModelGroup = "Hosted" | "OpenCode free" | "Muse" | "Private";
export type ModelProfile = "rich" | "standard" | "lite";

export interface ModelInfo {
  id: string;
  /** Full label shown in the picker. */
  label: string;
  /** Two or three words for compact chips. */
  short: string;
  group: ModelGroup;
  description: string;
  /** One-line strength note shown under the picker. */
  strength: string;
  profile: ModelProfile;
  temperature: number;
  maxOutputTokens: number;
  /** Ordered lanes to retry when this one fails before anything streams. */
  fallback: string[];
  /** 1–3, for the picker's capability dots. */
  quality: 1 | 2 | 3;
  speed: 1 | 2 | 3;
}

export const MODELS: ModelInfo[] = [
  {
    id: "flash",
    label: "Gemini 3.6 Flash",
    short: "Flash",
    group: "Hosted",
    description: "Hosted default — strong dashboards, daily free quota",
    strength: "Best default for rich analytical dashboards.",
    profile: "rich",
    temperature: 0.35,
    maxOutputTokens: 8000,
    fallback: ["compat", "zen-deepseek", "local"],
    quality: 3,
    speed: 3,
  },
  {
    id: "compat",
    label: "Custom · OpenAI-compatible",
    short: "Custom",
    group: "Hosted",
    description: "Your own OpenAI-compatible endpoint (env-configured; e.g. Qwen token-plan)",
    strength: "Model-agnostic: whatever provider the owner seats, no OpenAI account needed.",
    profile: "rich",
    temperature: 0.35,
    maxOutputTokens: 8000,
    fallback: ["zen-deepseek", "local"],
    quality: 3,
    speed: 2,
  },
  {
    id: "flash-x2",
    label: "Flash ×2 · best of two",
    short: "Flash ×2",
    group: "Hosted",
    description: "Two drafts, checker picks the cleaner one",
    strength: "Highest reliability on data dashboards; twice the tokens.",
    profile: "rich",
    temperature: 0.4,
    maxOutputTokens: 8000,
    fallback: ["flash", "zen-deepseek"],
    quality: 3,
    speed: 1,
  },
  {
    id: "zen-pickle",
    label: "Big Pickle",
    short: "Pickle",
    group: "OpenCode free",
    description: "Large general model, free via OpenCode",
    strength: "Creative layouts and longer prose.",
    profile: "standard",
    temperature: 0.45,
    maxOutputTokens: 8000,
    fallback: ["zen-deepseek", "flash"],
    quality: 3,
    speed: 2,
  },
  {
    id: "zen-deepseek",
    label: "DeepSeek V4.1 Flash",
    short: "DeepSeek",
    group: "OpenCode free",
    description: "Fast, disciplined structured output",
    strength: "Most consistent free lane for OpenUI Lang.",
    profile: "standard",
    temperature: 0.35,
    maxOutputTokens: 8000,
    fallback: ["flash", "local"],
    quality: 3,
    speed: 3,
  },
  {
    id: "zen-mimo",
    label: "MiMo V2.6 Flash",
    short: "MiMo",
    group: "OpenCode free",
    description: "Compact, quick, best on simple asks",
    strength: "Fast first drafts; keep dashboards small.",
    profile: "lite",
    temperature: 0.45,
    maxOutputTokens: 6000,
    fallback: ["zen-deepseek", "flash"],
    quality: 2,
    speed: 3,
  },
  {
    id: "zen-iceman",
    label: "Iceman",
    short: "Iceman",
    group: "OpenCode free",
    description: "Balanced free model",
    strength: "Good all-rounder when Flash quota is out.",
    profile: "standard",
    temperature: 0.4,
    maxOutputTokens: 8000,
    fallback: ["zen-deepseek", "flash"],
    quality: 2,
    speed: 2,
  },
  {
    id: "zen-flint",
    label: "Flint 40B",
    short: "Flint",
    group: "OpenCode free",
    description: "40B open model, free",
    strength: "Simple reports and tables.",
    profile: "lite",
    temperature: 0.5,
    maxOutputTokens: 6000,
    fallback: ["zen-deepseek", "flash"],
    quality: 2,
    speed: 2,
  },
  {
    id: "zen-nemotron-vl",
    label: "Nemotron 3.5 Super VL",
    short: "Nemotron VL",
    group: "OpenCode free",
    description: "Vision-language model, free",
    strength: "Good for visual and mixed-media asks.",
    profile: "standard",
    temperature: 0.45,
    maxOutputTokens: 8000,
    fallback: ["zen-deepseek", "flash"],
    quality: 2,
    speed: 2,
  },
  {
    id: "zen-nemotron",
    label: "Nemotron 3.5 Lightning",
    short: "Lightning",
    group: "OpenCode free",
    description: "Very fast, lighter reasoning",
    strength: "Quick simple layouts.",
    profile: "lite",
    temperature: 0.5,
    maxOutputTokens: 6000,
    fallback: ["zen-deepseek", "flash"],
    quality: 1,
    speed: 3,
  },
  {
    id: "zen-hy4",
    label: "Hy4 Flash",
    short: "Hy4",
    group: "OpenCode free",
    description: "Fast free lane",
    strength: "Short answers and single-card views.",
    profile: "lite",
    temperature: 0.5,
    maxOutputTokens: 6000,
    fallback: ["zen-deepseek", "flash"],
    quality: 1,
    speed: 3,
  },
  {
    id: "zen-seaglass",
    label: "Seaglass Alpha",
    short: "Seaglass",
    group: "OpenCode free",
    description: "Experimental alpha model",
    strength: "Experimental; verify figures.",
    profile: "lite",
    temperature: 0.55,
    maxOutputTokens: 6000,
    fallback: ["zen-deepseek", "flash"],
    quality: 1,
    speed: 3,
  },
  {
    id: "zen-tidepool",
    label: "Tidepool Alpha",
    short: "Tidepool",
    group: "OpenCode free",
    description: "Experimental alpha model",
    strength: "Experimental; verify figures.",
    profile: "lite",
    temperature: 0.55,
    maxOutputTokens: 6000,
    fallback: ["zen-deepseek", "flash"],
    quality: 1,
    speed: 3,
  },
  {
    id: "muse-me",
    label: "Cho-zen1 · Muse",
    short: "Muse",
    group: "Muse",
    description: "Live tunnel to the Muse model",
    strength: "Rich layouts through the local tunnel.",
    profile: "rich",
    temperature: 0.4,
    maxOutputTokens: 8000,
    fallback: ["ember", "zen-deepseek"],
    quality: 3,
    speed: 2,
  },
  {
    id: "ember",
    label: "Muse Ember",
    short: "Ember",
    group: "Muse",
    description: "Hosted Ember proxy",
    strength: "Polished long-form dashboards.",
    profile: "rich",
    temperature: 0.4,
    maxOutputTokens: 8000,
    fallback: ["muse-me", "zen-deepseek"],
    quality: 3,
    speed: 2,
  },
  {
    id: "local",
    label: "Local model",
    short: "Local",
    group: "Private",
    description: "On this box, nothing leaves the machine",
    strength: "Private and offline; smallest context.",
    profile: "lite",
    temperature: 0.4,
    maxOutputTokens: 4096,
    fallback: [],
    quality: 1,
    speed: 3,
  },
  {
    id: "harness",
    label: "Harness · DeepSeek + tools",
    short: "Harness",
    group: "Private",
    description: "DeepSeek harness session — searches the 5,333-tool catalog and runs real tools",
    strength: "Live tool use: searches the catalog, runs commands, builds from real output.",
    profile: "rich",
    temperature: 0.35,
    maxOutputTokens: 8000,
    fallback: ["zen-deepseek", "flash"],
    quality: 3,
    speed: 1,
  },
];

export const DEFAULT_MODEL = "flash";

export const MODEL_MAP: ReadonlyMap<string, ModelInfo> = new Map(
  MODELS.map((m) => [m.id, m]),
);

export function modelInfo(id: string | undefined | null): ModelInfo {
  return (id && MODEL_MAP.get(id)) || MODEL_MAP.get(DEFAULT_MODEL)!;
}

export function groupModels(models: ModelInfo[] = MODELS): { group: ModelGroup; items: ModelInfo[] }[] {
  const order: ModelGroup[] = ["Hosted", "OpenCode free", "Muse", "Private"];
  return order
    .map((group) => ({ group, items: models.filter((m) => m.group === group) }))
    .filter((g) => g.items.length > 0);
}

/** The lane plus its fallbacks, de-duplicated and self-excluded. */
export function modelChain(id: string): string[] {
  const info = modelInfo(id);
  const seen = new Set<string>();
  const chain = [info.id, ...info.fallback].filter((m) => {
    if (seen.has(m)) return false;
    seen.add(m);
    return m !== info.id;
  });
  return [info.id, ...chain];
}

/**
 * Extra instructions per capability tier. Appended to the generated system
 * prompt; weaker free models need shorter, more prescriptive output.
 */
export function profileGuidance(profile: ModelProfile): string {
  if (profile === "rich") {
    return [
      "OUTPUT TIER: RICH. Build a complete, decision-ready dashboard.",
      "- Lead with 4–6 KPI tiles in a Kpis strip, each with a previous-period value, a sensible format preset and one short hint.",
      "- Structure the body as a Dashboard with a FilterBar and 2–3 Sections of Rows and DashboardCards; one primary visual per card.",
      "- Use at least two different visual families (time series, bars, donut, leaderboard or table) and include one Table of the underlying records when data is attached.",
      "- Close with one short TextContent insight that names the most important movement and what to do about it.",
      "- Add marker or reference lines only when they explain a real event in the data.",
    ].join("\n");
  }
  if (profile === "standard") {
    return [
      "OUTPUT TIER: STANDARD. Prioritise correctness and clean structure over breadth.",
      "- Build 4 KPI tiles (Kpi with previous value + format), one trend or bar visual, one table of records, and one 1–2 sentence insight.",
      "- Wrap the page in Stack; use Dashboard + Section + Row + DashboardCard when the answer is a dashboard, Card + Stack otherwise.",
      "- Use references (short variables) for anything used more than once, but keep the program under about 60 assignments.",
      "- Do not attempt 3D, maps or multi-series charts with more than three series.",
      "- Every number in a KPI or table must be traceable to the user's data or the user's own message. Never invent figures.",
    ].join("\n");
  }
  return [
    "OUTPUT TIER: LITE. Be small, literal and safe.",
    "- Emit at most 3 KPI tiles, one chart (Bars, Donut or TimeSeries), one Table, and one short TextContent insight.",
    "- Use Card + Stack only; do not use Dashboard, FilterBar, nested Rows or references. Nest at most two levels deep.",
    "- Use simple components and plain values: no 3D, maps, carousels, SVG primitives, popovers or custom formats beyond number, percent, currency-compact.",
    "- Keep the whole program under about 40 lines. If the ask is large, build the most useful subset and say what was omitted.",
    "- Never invent data. If no data was supplied, use clearly illustrative values in a chart only when the user asked for a sample.",
  ].join("\n");
}

/** Short label for provenance / headers. */
export function modelBadge(id: string): string {
  return modelInfo(id).short;
}

/** Which backend lane serves this model — used for the health dot. */
export function laneForModel(id: string): "thesys" | "zen" | "muse" | "ember" | "local" | "harness" | "compat" {
  const info = modelInfo(id);
  if (info.group === "OpenCode free") return "zen";
  if (info.id === "compat") return "compat";
  if (info.id === "harness") return "harness";
  if (info.id === "muse-me") return "muse";
  if (info.id === "ember") return "ember";
  if (info.id === "local") return "local";
  return "thesys";
}
