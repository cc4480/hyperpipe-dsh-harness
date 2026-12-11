/**
 * 0.8B helper lane (Dec 7-8 recipe, rebuilt 2026-12-10).
 * Pipeline: QUERY -> gateway search -> PICK -> describe -> DRAFT code ->
 * execute -> SUMMARIZE -> OpenUI render. Each call pins
 * enable_thinking=false: without it the stock Qwen3.5-0.8B burns its
 * budget in reasoning_content (measured live: 2.9s direct vs 10-18s).
 * Formats enforced in code (strip fences/think, truncate loops).
 */
import { describeTool, executeCode, searchTools } from "./super-anything";

export const HELPER_MODEL_ID = "helper-0.8b";
export const HELPER_BASE_URL = "http://127.0.0.1:8090/v1";

export function isHelperModel(model: string, baseUrl: string): boolean {
  return model === HELPER_MODEL_ID && baseUrl.includes("127.0.0.1:8090");
}

const QUERY_SYS =
  'Convert the user intent into ONLY a tool-catalog search query: 2-7 keywords taken from THIS intent, lowercase, no punctuation, no quotes, nothing else.';
const PICK_SYS =
  "Output exactly 2 lines. Line 1: the tool name only from the list. Line 2: why, one sentence. The best tool answers the intent DIRECTLY in one call. A search/inspect/list tool that only FINDS things is wrong when another tool already returns the answer. No code, no fences.";
const DRAFT_SYS =
  'Output ONLY JavaScript code, nothing else. No fences. No console.log. No JSON. No explanations. Example shape: const r = await codemode.call("alterego.system_info", {}); return JSON.stringify(r).slice(0, 1500);';
const SUMMARIZE_SYS =
  "You summarize raw tool output in at most 600 characters. Keep every number, name, error and status. Drop repeated rows and boilerplate. Plain text only, no code, no fences.";
const OPENUI_SYS = [
  "You output ONLY an OpenUI program. No prose, no fences. One statement per line: name = Expression. root first line. Every variable must be referenced.",
  "Arguments are POSITIONAL only. NEVER use name= or name: syntax. NEVER wrap values in extra brackets.",
  'Components: Col(children), Row(children), Title(text,"lg"), Text(text,"sm"), Card(children), Table(columns, rows), Chart(type, data, xKey, seriesKeys) with type "bar"|"line"|"pie".',
  "Table example:",
  "root = Col([t, tab])",
  't = Title("RAM", "lg")',
  'tab = Table(["Item", "Value"], [["Used", "8.3 GB"], ["Available", "6.9 GB"]])',
  "Chart example (copy this shape exactly):",
  "root = Col([t, c])",
  't = Title("Queue", "lg")',
  'c = Chart("bar", [{label: "pending", value: 0}, {label: "failed", value: 0}], "label", ["value"])',
].join("\n");

export const HELPER_INSTRUCTION_TOKENS_EST = Math.round(
  (QUERY_SYS.length + PICK_SYS.length + DRAFT_SYS.length + SUMMARIZE_SYS.length + OPENUI_SYS.length) / 4,
);

type HelperChatResult = { text: string; promptTokens: number; completionTokens: number; ms: number };

async function helperChat(
  baseUrl: string,
  system: string,
  user: string,
  maxTokens: number,
  signal?: AbortSignal,
): Promise<HelperChatResult> {
  const t0 = Date.now();
  const res = await fetch(`${baseUrl.replace(/\/$/, "")}/chat/completions`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      model: HELPER_MODEL_ID,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
      max_tokens: maxTokens,
      temperature: 0.1,
      chat_template_kwargs: { enable_thinking: false },
    }),
    signal,
  });
  if (!res.ok) throw new Error(`helper HTTP ${res.status}`);
  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
    usage?: { prompt_tokens?: number; completion_tokens?: number };
  };
  const raw = data.choices?.[0]?.message?.content ?? "";
  return {
    text: cleanEmission(raw),
    promptTokens: data.usage?.prompt_tokens ?? 0,
    completionTokens: data.usage?.completion_tokens ?? 0,
    ms: Date.now() - t0,
  };
}

/** Strip fences + think tags; truncate looped repetitions. */
export function cleanEmission(raw: string): string {
  let s = raw;
  const thinkEnd = s.indexOf("</think>");
  if (thinkEnd >= 0 && s.slice(0, thinkEnd).includes("<think>")) {
    const after = s.slice(thinkEnd + "</think>".length);
    if (after.trim()) s = after;
  }
  s = s.replace(/```(?:javascript|js|openui|lang)?\s*/gi, "");
  s = s.replace(/```/g, "");
  const lines = s.split("\n");
  const out: string[] = [];
  const seen = new Set<string>();
  let rootSeen = false;
  for (const line of lines) {
    const t = line.trim();
    if (!t) continue;
    if (t.startsWith("root =")) {
      if (rootSeen) break;
      rootSeen = true;
    }
    if (seen.has(t) && t.length > 12) break;
    seen.add(t);
    out.push(line);
    if (out.length >= 24) break;
  }
  return out.join("\n").trim();
}

interface Stub { tool: string; args: string; description: string }

function normalizeStubs(raw: unknown): Stub[] {
  const arr = Array.isArray(raw) ? raw : [];
  const stubs: Stub[] = [];
  for (const item of arr) {
    if (!item || typeof item !== "object") continue;
    const o = item as { tool?: unknown; name?: unknown; args?: unknown; description?: unknown };
    const tool = typeof o.tool === "string" ? o.tool : typeof o.name === "string" ? o.name : "";
    if (!tool) continue;
    stubs.push({
      tool,
      args: typeof o.args === "string" ? o.args : "",
      description: typeof o.description === "string" ? o.description : "",
    });
  }
  return stubs;
}

function stubLines(stubs: Stub[]): string {
  return stubs.map((s) => `${s.tool} (${s.args || "no args"}) - ${s.description}`).join("\n");
}

const FINDER_HINTS = ["search", "inspect", "list", "find", "lookup", "recall", "describe"];
const DIRECT_HINTS = ["system_info", "status", "system_status", "health", "autonomy_status"];
// Intent-keyed direct preferences (checked before generic hints): status
// intents about autonomy must land on the autonomy status tool, not a
// generic system_info (whose alterego upstream may be the remote PC).
const INTENT_DIRECT: Array<{ re: RegExp; tool: string }> = [
  { re: /autonomy|superagent|goal queue|ticket/, tool: "autonomy-anything.autonomy_status" },
];

function intentDirectTool(intent: string, stubs: Stub[]): string | null {
  for (const { re, tool } of INTENT_DIRECT) {
    if (re.test(intent.toLowerCase()) && stubs.some((s) => s.tool === tool)) return tool;
  }
  return null;
}
const DIRECT_EXCLUDE = ["file_info", "tls_info", "cert_info"];

function isDirectStub(tool: string): boolean {
  const n = tool.split(".").pop() ?? tool;
  if (DIRECT_EXCLUDE.some((x) => n.includes(x))) return false;
  return DIRECT_HINTS.some((h) => n.includes(h));
}

/**
 * Deterministic preference guard: the 0.8B reliably mis-picks finder tools
 * (search_files for a RAM question). When the model pick is a finder and a
 * direct-answer stub exists, prefer the direct one. Returns the model pick
 * unchanged otherwise (honest pipeline, no silent reroute surprises in logs:
 * caller surfaces `picked`).
 */
function preferDirect(picked: string, stubs: Stub[], intent = ""): string {
  const low = intent.toLowerCase();
  // User explicitly named/loaded a tool: respect the model pick, never reroute.
  if (/load|show me|describe|use the tool|tool [a-z-]+\./.test(low)) return picked;
  if (low.includes(picked.toLowerCase())) return picked;
  const name = picked.split(".").pop() ?? picked;
  const isFinder = FINDER_HINTS.some((h) => name.includes(h));
  if (!isFinder) return picked;
  const direct = stubs.find((s) => {
    const n = s.tool.split(".").pop() ?? s.tool;
    return isDirectStub(s.tool) && s.tool !== picked;
  });
  return direct ? direct.tool : picked;
}

function pickToolId(pickText: string, stubs: Stub[], intent = ""): string | null {
  const first = pickText.split("\n")[0]?.trim() ?? "";
  const direct = stubs.find((s) => s.tool === first);
  if (direct) return preferDirect(direct.tool, stubs, intent);
  const hit = stubs.find((s) => first.includes(s.tool) || s.tool.includes(first.replace(/\s.*$/, "")));
  return hit ? preferDirect(hit.tool, stubs, intent) : null;
}

/**
 * N11 guard: tool ids are catalog identifiers, never code. The helper lane
 * interpolates the pick into auto-executed JavaScript, so refuse anything
 * that could escape a string literal (quotes, backslashes, newlines, spaces)
 * or is absurdly long. Server/tool segments use [A-Za-z0-9_.-] only.
 */
export function isSafeToolId(tool: string): boolean {
  return typeof tool === "string" && tool.length > 0 && tool.length <= 200 && /^[A-Za-z0-9_][A-Za-z0-9_.-]*$/.test(tool);
}

export interface HelperTurnResult {
  query: string;
  picked: string | null;
  draftCode: string | null;
  rawResult: string | null;
  summary: string;
  openui: string | null;
  stages: Array<{ job: string; ms: number; promptTokens: number; completionTokens: number }>;
}

export async function runHelperTurn(params: {
  baseUrl: string;
  intent: string;
  wantChart: boolean;
  wantTable: boolean;
  signal?: AbortSignal;
}): Promise<HelperTurnResult> {
  const { baseUrl, intent, signal } = params;
  const stages: HelperTurnResult["stages"] = [];
  const record = (job: string, r: HelperChatResult) =>
    stages.push({ job, ms: r.ms, promptTokens: r.promptTokens, completionTokens: r.completionTokens });

  const q = await helperChat(baseUrl, QUERY_SYS, `Intent: ${intent}`, 60, signal);
  record("QUERY", q);
  const rawQuery = q.text.split("\n")[0].replace(/^[`"']|[`"']$/g, "").trim();
  // Code-side sanity: stochastic meta answers ("search query: 2-7 keywords...")
  // or runaway length fall back to intent keywords. Never trust blindly.
  const META_QUERY = /search query|keywords|lowercase|punctuation|nothing else|tool-catalog/i;
  const intentKeywords = intent.toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter((w) => w.length > 2 && !["the", "and", "for", "this", "that", "how", "what", "using", "right", "now"].includes(w)).slice(0, 6).join(" ");
  const query =
    rawQuery && !META_QUERY.test(rawQuery) && rawQuery.split(/\s+/).length <= 8
      ? rawQuery
      : intentKeywords || intent;

  let found = normalizeStubs(await searchTools(query, 6));
  // Deterministic intent stub injection: search recall is stochastic at
  // 0.8B scale; when the intent keys a known direct tool, ensure its stub
  // is present (describe below confirms it exists before drafting).
  for (const { re, tool } of INTENT_DIRECT) {
    if (re.test(intent.toLowerCase()) && !found.some((s) => s.tool === tool)) {
      found = [{ tool, args: "", description: "Direct status tool for this intent." }, ...found];
      console.log(`[helper] INJECT_STUB ${tool}`);
    }
  }
  console.log(`[helper] QUERY=${JSON.stringify(query)} stubs=${found.map((s) => s.tool).join(",")}`);
  if (found.length === 0) {
    return { query, picked: null, draftCode: null, rawResult: null, summary: `No tools matched query "${query}".`, openui: null, stages };
  }

  const p = await helperChat(baseUrl, PICK_SYS, `Intent: ${intent}\nTools:\n${stubLines(found)}`, 80, signal);
  record("PICK", p);
  console.log(`[helper] PICK_RAW=${JSON.stringify(p.text.slice(0, 160))}`);
  const namedTool = found.find((s) => intent.toLowerCase().includes(s.tool.toLowerCase()));
  if (namedTool) console.log(`[helper] NAMED_TOOL=${namedTool.tool}`);
  let picked = namedTool ? namedTool.tool : pickToolId(p.text, found, intent);
  // Intent-keyed direct preference wins over the model pick when present
  // in the searched stubs (autonomy intent -> autonomy_status, live).
  const intentTool = intentDirectTool(intent, found);
  if (intentTool && !namedTool) {
    console.log(`[helper] INTENT_DIRECT ${intentTool} (model pick was ${picked})`);
    picked = intentTool;
  }
  // If the pick is a finder tool and no direct-answer stub was in the
  // top-6, re-search once with an info-biased query and prefer direct.
  if (picked) {
    const pname = picked.split(".").pop() ?? picked;
    const isFinder = FINDER_HINTS.some((h) => pname.includes(h));
    const hasDirect = found.some((s) => isDirectStub(s.tool));
    if (isFinder && !hasDirect && !namedTool) {
      const wider = normalizeStubs(await searchTools(`${query} system info`, 8));
      const directHit = wider.find((s) => isDirectStub(s.tool));
      if (directHit) {
        found = wider;
        picked = directHit.tool;
        console.log(`[helper] PICK_REROUTED finder->direct ${directHit.tool}`);
      }
    }
  }
  console.log(`[helper] PICKED=${picked}`);
  if (!picked) {
    return { query, picked: null, draftCode: null, rawResult: null, summary: `Helper pick did not match any searched tool. Pick said: ${p.text.slice(0, 200)}`, openui: null, stages };
  }
  // N11: the pick is untrusted text (model output / upstream catalog names).
  // It feeds auto-executed code below, so it must be a plain catalog id.
  if (!isSafeToolId(picked)) {
    return { query, picked, draftCode: null, rawResult: null, summary: `Helper pick ${JSON.stringify(picked.slice(0, 80))} is not a safe tool id; refusing to draft or execute code.`, openui: null, stages };
  }

  let schemaHint = "";
  let noArgsTool = false;
  let requiredArgs: string[] = [];
  try {
    const d = await describeTool(picked);
    schemaHint = JSON.stringify(d).slice(0, 600);
    const schema = (d as { inputSchema?: { properties?: Record<string, unknown>; required?: string[] } }).inputSchema;
    const props = schema?.properties ?? {};
    requiredArgs = schema?.required ?? [];
    noArgsTool = Object.keys(props).length === 0 && requiredArgs.length === 0;
  } catch {
    schemaHint = "(schema unavailable)";
  }
  if (noArgsTool) {
    console.log(`[helper] NOARGS_TOOL=${picked} forcing {}`);
  }

  const stub = found.find((s) => s.tool === picked);
  const draftUser = [
    `Intent: ${intent}`,
    `Tool: ${picked} (${stub?.args || "no args"}) - ${stub?.description || ""}`,
    `Schema: ${schemaHint}`,
    `Write code calling ${picked}. Fill REQUIRED arguments with real values from the intent. Never invent values for optional fields. If the tool takes NO arguments, call it with exactly {}.`,
    `Never invent fake paths, hosts, users, or numbers. If unsure of an optional value, omit it.`,

    `const r = await codemode.call(${JSON.stringify(picked)}, {});`,
    `return JSON.stringify(r).slice(0, 1500);`,
  ].join("\n");
  const dft = await helperChat(baseUrl, DRAFT_SYS, draftUser, 220, signal);
  record("DRAFT", dft);
  let draftCode = dft.text;
  // Pre-execution syntax check: the 0.8B sometimes emits truncated/invalid
  // JS (observed SyntaxError). Catch locally, retry once with the error,
  // instead of burning a gateway execute on known-bad code.
  const syntaxError = (code: string): string | null => {
    try { new Function(`return (async () => { ${code} })`); return null; }
    catch (e) { return e instanceof Error ? e.message : String(e); }
  };
  const firstSyntax = syntaxError(draftCode);
  if (firstSyntax && !noArgsTool) {
    console.log(`[helper] DRAFT_SYNTAX=${firstSyntax.slice(0, 120)} retrying`);
    const retry = await helperChat(baseUrl, DRAFT_SYS, `${draftUser}\nYour previous code had a syntax error: ${firstSyntax.slice(0, 160)}\nWrite corrected JavaScript only, same shape, complete statements.`, 220, signal).catch(() => null);
    if (retry) { record("DRAFT-SYNTAX-RETRY", retry); draftCode = retry.text; }
  }
  // Deterministic fix: no-arg tools always execute with {} (model invents
  // fake args otherwise). Required-arg tools keep drafted code (retry path
  // below still applies on syntax errors).
  const forcedCode = `const r = await codemode.call(${JSON.stringify(picked)}, {});\nreturn JSON.stringify(r).slice(0, 1500);`;
  if (noArgsTool) draftCode = forcedCode;

  let rawResult: string | null = null;
  let execError: string | null = null;
  // N11: auto-exec goes through executeCode -> core.mjs dispatch("execute"),
  // which runs the program in a confined child process (scrubbed env, bwrap
  // jail when available, JSON-only bridge). Drafted code never runs in the
  // UI/gateway process realm.
  const tryExecute = async (code: string) => {
    const out = await executeCode(code, 30000);
    return typeof out === "string" ? out : JSON.stringify(out);
  };
  try {
    rawResult = await tryExecute(draftCode);
  } catch (e) {
    execError = e instanceof Error ? e.message : String(e);
    // One corrective retry: feed the syntax error back and demand code only.
    const retry = await helperChat(
      baseUrl,
      DRAFT_SYS,
      `${draftUser}\nYour previous code failed: ${execError.slice(0, 200)}\nWrite corrected JavaScript only, same shape.`,
      220,
      signal,
    ).catch(() => null);
    if (retry) {
      record("DRAFT-RETRY", retry);
      draftCode = retry.text;
      try {
        rawResult = await tryExecute(draftCode);
        execError = null;
      } catch (e2) {
        execError = e2 instanceof Error ? e2.message : String(e2);
      }
    }
  }
  if (execError) {
    return { query, picked, draftCode, rawResult: null, summary: `Tool ${picked} failed: ${execError}`, openui: null, stages };
  }

  const wantsVisual = params.wantChart || params.wantTable;
  if (wantsVisual) {
    const kind = params.wantChart ? "chart" : "table";
    const o = await helperChat(
      baseUrl,
      OPENUI_SYS,
      `Data: ${String(rawResult).slice(0, 2200)}\nMake a ${kind} from this data. One program only.`,
      320,
      signal,
    );
    record("OPENUI", o);
    const s = await helperChat(baseUrl, SUMMARIZE_SYS, `Raw output: ${String(rawResult).slice(0, 2200)}`, 200, signal);
    record("SUMMARIZE", s);
    return { query, picked, draftCode, rawResult, summary: s.text, openui: o.text, stages };
  }

  const s = await helperChat(baseUrl, SUMMARIZE_SYS, `Raw output: ${String(rawResult).slice(0, 2200)}`, 200, signal);
  record("SUMMARIZE", s);
  return { query, picked, draftCode, rawResult, summary: s.text, openui: null, stages };
}

export function wantsVisualKind(intent: string): { chart: boolean; table: boolean } {
  const t = intent.toLowerCase();
  return {
    chart: /\b(chart|graph|plot)\b/.test(t),
    table: /\b(table|list|rows|columns)\b/.test(t),
  };
}
