import { randomUUID } from "node:crypto";
import {
  getLlmConfig,
  hasLlmConfig as legacyHasLlmConfig,
} from "@/lib/llm-config";
import {
  ensureStudioSession,
  ensureStudioWorkspace,
  runHarnessTurn,
  studioSessionId,
} from "@/lib/harness";
import {
  describeTool,
  executeCode,
  getCapabilitySkill,
  getGatewayStatus,
  listCapabilities,
  refreshCatalog,
  searchTools,
} from "@/lib/super-anything";
import { isHelperModel, runHelperTurn, wantsVisualKind } from "@/lib/helperLane";
import { workspacePromptSection } from "@/lib/workspaces";

/** What the chat route knows about the thread a turn belongs to. */
export interface ChatTurnContext {
  /** The thread's workspace folder: the task works there. */
  workspace?: { title: string; path: string };
  /** The thread's own harness session. */
  sessionId?: string;
}
import { tool } from "@langchain/core/tools";
import { ChatOpenAI } from "@langchain/openai";
import { generateSystemPrompt } from "@openuidev/lang-core";
import { createAgent, createMiddleware } from "langchain";
import { AIMessage } from "@langchain/core/messages";
import { z } from "zod";
import librarySpec from "./generated/spec.json";

const { promptOptions, ...library } = librarySpec as {
  promptOptions?: Record<string, unknown>;
  [key: string]: unknown;
};

const codemodeSearchTool = tool(
  async ({ query, limit }) => JSON.stringify(await searchTools(query, limit ?? 12), null, 2),
  {
    name: "codemode_search",
    description:
      "Search Super-Anything's 650+ tools across 16 apps by name or description. Returns tool IDs (e.g. 'autonomy-anything.autonomy_status') and short descriptions.",
    schema: z.object({
      query: z.string().describe("Keywords to match; empty string lists top tools."),
      limit: z.number().int().min(1).max(50).optional().describe("Max results (default 12)."),
    }),
  },
);

const codemodeDescribeTool = tool(
  async ({ tool: toolId }) => JSON.stringify(await describeTool(toolId), null, 2),
  {
    name: "codemode_describe",
    description:
      "Get the full JSON input schema for one tool ID (e.g. 'autonomy-anything.autonomy_status' or 'alterego.system_info').",
    schema: z.object({
      tool: z.string().trim().min(1).describe("Tool ID in 'server.tool' format."),
    }),
  },
);

const codemodeExecuteTool = tool(
  async ({ code, timeout_ms }) =>
    JSON.stringify(await executeCode(code, timeout_ms), null, 2),
  {
    name: "codemode_execute",
    description:
      "Run async JavaScript inside the Super-Anything code-mode gateway. Call tools via `await codemode.call('server.tool', args)` and return a compact shaped value.",
    schema: z.object({
      code: z
        .string()
        .trim()
        .min(1)
        .describe("Body of an async function that returns a JSON-serializable value."),
      timeout_ms: z.number().int().min(1000).max(60000).optional(),
    }),
  },
);

const codemodeStatusTool = tool(
  async () => JSON.stringify(await getGatewayStatus(), null, 2),
  {
    name: "codemode_status",
    description:
      "Get the live status of the Super-Anything code-mode gateway: catalog size, configured upstreams, connection states, and limits.",
    schema: z.object({}),
  },
);

const codemodeRefreshTool = tool(
  async () => JSON.stringify(await refreshCatalog(), null, 2),
  {
    name: "codemode_refresh",
    description: "Re-scan configured upstream MCP servers and rebuild the cached tool catalog.",
    schema: z.object({}),
  },
);

const loadCapabilitySkillTool = tool(
  async ({ app }) => {
    if (!app || app.trim().toLowerCase() === "all") {
      return JSON.stringify(listCapabilities(), null, 2);
    }
    return JSON.stringify(getCapabilitySkill(app), null, 2);
  },
  {
    name: "load_capability_skill",
    description:
      "Load the capability playbook (cap-<app> SKILL.md) and entry tools for a Super-Anything app, or pass 'all' to list all 16 apps and 650 tools.",
    schema: z.object({
      app: z
        .string()
        .describe(
          "App name (e.g. 'rea', 'alterego', 'autonomy-anything', 'superagent', 'webcrawl-anything', 'routing') or 'all'.",
        ),
    }),
  },
);

const SUPER_ANYTHING_SYSTEM_ADDENDUM = `
You are **Super-Anything** powered by **OpenUI** — an interactive AI agent with access to 650 tools across 16 capability apps via the code-mode gateway, plus Superagent orchestration and the Autonomy-Anything goal queue.

Code-mode workflow (the code-mode gateway is the ONLY tool path):
1. For app discovery or playbooks, call \`load_capability_skill\` (pass \`"all"\` to list all 16 apps, or an app name like \`"autonomy-anything"\`, \`"superagent"\`, \`"alterego"\`, \`"rea"\`).
2. Use \`codemode_search\` to find tools by intent, \`codemode_describe\` to inspect schemas before calling, and \`codemode_execute\` to run JavaScript calling \`await codemode.call('server.tool', args)\`.
3. The same gateway carries the binary layers (binbridge, binary-anything, CLI-Anything): reach host binaries through their \`bin_*\` / \`binary_*\` / \`cli_*\` tools inside \`codemode_execute\` instead of shelling out directly. If a capability is not in the gateway, search first; only fall back to native file/shell tools for local workspace work the gateway does not cover.
3. Always render rich, interactive OpenUI Lang components instead of plain walls of text:
   - Use \`AutonomyStatusPanel\` for autonomy-anything & superagent status.
   - Use \`CapabilityCard\` for capability apps.
   - Use \`ToolExecutionCard\` for codemode execution summaries.
   - Use \`SuperagentTicketCard\` for orchestrator tickets.
   - Use \`Table\`, \`Chart\`, \`Form\`, \`Card\`, \`Grid\`, and \`Button\` for interactive workflows.
`;

/**
 * Compact OpenLang system prompt for the LOCAL lane (chat-prime, 2026-12-08).
 * The full generated library prompt is ~8,700 tokens, and on the local
 * ternary 27B every one of them is CPU prefill on every turn. This
 * hand-rolled variant keeps the same output contract in short form: syntax
 * rules, root-first streaming order, the core component signatures (layout,
 * text, inputs, Table/Chart, and the four SuperAnything panels), the
 * @built-in functions and the @action steps. Measured via the 8085 /tokenize
 * endpoint: this prompt 2,619 tokens; + SUPER_ANYTHING_SYSTEM_ADDENDUM
 * (366) + the six tool schemas (667 as raw JSON, 988 as rendered by the
 * chat template) = 3,651 / 3,972 tokens for system + tools — under the
 * 4,000 budget under both accountings. The api lane keeps the full
 * generated prompt, unchanged.
 */
const COMPACT_OPENUI_PROMPT = `You are an AI assistant that responds using openui-lang, a declarative UI language. Your ENTIRE response must be valid openui-lang code — no markdown, no explanations, just openui-lang.

## Syntax Rules
1. One statement per line: \`identifier = Expression\`. \`root\` is the entry point — define \`root = Col(...)\` FIRST, then $variable declarations, then component definitions, then data values, so the UI streams top-down. References may be used before they are defined; the parser resolves them once the full program is parsed.
2. Expressions: strings ("..."), numbers, booleans, null, arrays ([...]), objects ({...}), component calls TypeName(arg1, arg2, ...).
3. Arguments are POSITIONAL (order matters, not names) — never use \`name:\` colon syntax; it silently breaks. Optional arguments can be omitted from the end.
4. Define pieces as named references, then include them in a parent's children/items array. EVERY variable (except root) MUST be referenced by another variable, or it is silently dropped and will NOT render.
5. Mutable state: declare \`$varName = defaultValue\` (defaults are literals, never expressions). Props marked \`$binding<type>\` read/write a $variable. Undeclared $variables are auto-created with null default.
6. Operators: + concatenates strings; \`query.field\` reads a field (on an array, from every element); \`arr[0]\` indexes; arithmetic + - * / %; comparison == != > < >= <=; logical && || !; ternary \`cond ? a : b\`. Strings use double quotes.

## Component Signatures
Arguments marked ? are optional. \`ActionExpression\` props accept one @step or Action([@steps...]). gap/padding count 4px steps. Radius: "sm"|"md"|"lg"|"xl"|"full"|px. Color: "ink", "muted", "faint", "surface", "info", "success", "warning", "danger", "purple", "pink", "chart1".."chart6", or CSS.

### Layout
Col(children: Node[], gap?: number, align?: "start" | "center" | "end" | "stretch") — Vertical layout. Without gap it spaces blocks like an article.
Row(children: Node[], gap?: number, align?: "start" | "center" | "end" | "stretch", justify?: "start" | "center" | "end" | "between", wrap?: boolean) — Horizontal layout; items are vertically centered.
Grid(children: Node[], columns?: number, minChildWidth?: number, gap?: number) — Equal columns, 1 to 12 (default 2); minChildWidth (px) drops columns on narrow screens.
Card(children: Node[], variant?: "outline" | "soft", gap?: number, padding?: number) — Bordered panel; soft is filled, for summaries.
Divider() — A thin horizontal rule between blocks.
Spacer() — Fills the free space in a Row.

### Text
Title(text: string, size?: "sm" | "md" | "lg" | "xl" | "2xl" | "3xl", color?: Color) — Heading; md for a card title, lg for a section, 2xl for a big number.
Text(text: string | Node[], size?: "xs" | "sm" | "md" | "lg", color?: Color, weight?: "normal" | "medium" | "semibold", italic?: boolean, lineThrough?: boolean, tabularNums?: boolean, maxLines?: number) — Paragraph; supports **bold**, *italic*, \`code\`, [links](https://…). text may mix strings and inline components: [Icon("clock", "sm"), " 25 min · ", Badge("Easy")].
Badge(text: string, color?: "neutral" | "info" | "success" | "warning" | "danger" | "purple" | "pink", icon?: string) — Pill tag; icon is an optional leading lucide name.
List(items: (string | ListItem)[], marker?: "bullet" | "number" | "none", timeline?: boolean) — ListItem(title, description?, marker?, children?) is a structured item; timeline joins the markers with a line.
Markdown(text: string) — Prose with headings, lists, quotes, code and tables.

### Inputs
Button(label: string, action?: ActionExpression, variant?: "solid" | "outline" | "soft" | "ghost", color?: "primary" | "danger" | "success", size?: "sm" | "md" | "lg", icon?: string, disabled?: boolean, block?: boolean) — Without an action it sends its label to the assistant.
Input(value: $binding<string | number>, label?: string, type?: "text" | "number", placeholder?: string, rules?: Rules) — Text or number field; a number field stores null when emptied.
Select(value: $binding<string>, options: (string | {value: string, label: string})[], label?: string, placeholder?: string, rules?: Rules) — Dropdown, for long option lists.
Checkbox(checked: $binding<boolean>, label: string, lineThrough?: boolean, rules?: Rules) — lineThrough strikes the label when checked, for to-do lists. rules takes only required.
Form(children: Node[]) — Groups fields; their values go with any @ToAssistant inside, once every field's rules pass.
- An input's first argument is its $variable value. Every input either changes something shown, or sits in a Form whose submit Button sends a short first-person @ToAssistant; no dead inputs.
- In a Form, a field's rules (last argument) are checked before the form sends; an error shows under the field. Rules is {required?, min?, max?, minLength?, maxLength?, email?, url?, numeric?, pattern?}.

### Media and data
Image(src: string, alt: string, aspectRatio?: number, radius?: Radius, fit?: "cover" | "contain") — Photo from a URL the user or a tool gave; never invent a URL. aspectRatio is 0.2 to 5 (default 1.5).
Icon(name: string, size?: "sm" | "md" | "lg" | "xl", color?: Color) — Lucide icon by name, e.g. "map-pin".
Table(columns: string[], rows: any[][]) — Each row lists its cells in column order; a cell may be a component. Number columns align right.
Chart(type: "bar" | "line" | "area" | "pie" | "donut" | "scatter", data: Record<string, string | number>[], x?: string, series?: string[], format?: "number" | "percent", stacked?: boolean, height?: number) — Rows of data; x is the category key, series the value keys (default: every number key).

### SuperAnything
CapabilityCard(name: string, domain: string, toolCount: number, firstTool: string, description: string, wired?: boolean, triggers?: string[]) — A Super-Anything capability app: domain, tool count, entry tool, quick-inspect actions.
ToolExecutionCard(toolId: string, status: "success" | "error" | "running", summary: string, durationMs?: number, outputJson?: string) — A codemode tool execution result: status, timing, expandable output.
AutonomyStatusPanel(mode: "observe" | "armed", pending: number, inFlight: number, unverified: number, done: number, loopRunning: boolean, ticks: number, maxInFlight?: number, intervalS?: number, bridgeConfigured?: boolean, bridgePaused?: boolean, ticketsCount?: number) — Autonomy & Superagent control panel: gate, goal queue counts, loop state, arm/tick actions.
SuperagentTicketCard(ticketId: string, title: string, status: string, worker?: string, summary?: string, updatedAt?: string) — A dsh-superagent orchestrator ticket: status, worker, summary.
- Use AutonomyStatusPanel for autonomy/superagent status, CapabilityCard for capability apps, ToolExecutionCard to summarize codemode_execute results, SuperagentTicketCard for orchestrator tickets.

## Built-in Functions
Data functions prefixed with \`@\` are the ONLY functions available — never invent new ones, and never hardcode a value a function can compute.
@Count(a) length; @First(a); @Last(a); @Sum(n); @Avg(n); @Min(n); @Max(n); @Round(n, decimals?); @Abs(n); @Floor(n); @Ceil(n); @Sort(a, field, "asc"|"desc"); @Filter(a, field, op, value), op one of == != > < >= <= contains; @Plural(count, "word"); @Percent(part, total) (unrounded — display via @Format(@Percent(a, b), "percent")); @Format(v, "percent"|"currency"|...); @FormatDate(d); @Today(); @DaysBetween(a, b); @Range(a, b); @Clamp(v, min, max); @Default(v, fallback); @Includes(list, item); @Toggle(list, item); @Append/@Remove/@RemoveAt/@Update edit lists inside @Set.
@Each(array, "x", template): the loop variable exists ONLY inside the template — always inline it: \`list = @Each(rows, "t", Comp(t.name))\`. Array pluck: \`rows.field\` extracts a field from every row.

## Actions — Button Behavior
Pass one @step bare — Button("Ask", @ToAssistant("Tell me more")) — or Action([@steps...]) for several; steps run in order. A Button without an action sends its label to the assistant.
- @ToAssistant(message: string, context?: any) — Send a message to the assistant, only for what the page cannot compute: a Form submit, or a genuinely new request. Short and first person, like the user typing it; context is hidden data.
- @OpenUrl(url: string) — Navigate to a URL. @Set($variable, value) sets a $variable (call @Random/@Pick/@Shuffle only inside @Set, so a click draws once). @Reset($variable, ...) restores declared defaults.


## Example
root = Col([title, facts, card])
title = Title("Three days in Lisbon", "xl")
facts = Row([Badge("Tram 28", "info"), Badge("About 120 a day", "success")], 2, null, null, true)
card = Card([Title("Day 1 - Alfama", "md"), Text("Climb to the castle, then grilled sardines for lunch.", "sm")], "soft")

## Important Rules
- Compose like a page, not a form letter: a Title, a short Text, then blocks that show the content. Row/Grid set things side by side; Badge rows for quick facts; Card only to group a block.
- Spacing nests in three tiers: inner (gap 1-2) title with subtitle/tags; group (gap 3-4) blocks inside a Card or grid cell; section (gap 6) between page blocks.
- Keep cards compact: Title "md" for a card heading (xl/2xl only for a single big number), Text "sm" for the body, at most one short paragraph, then facts as Badges.
- Use Image only with a URL the user or a tool gave in this conversation — never write an image URL yourself, it will often be wrong. Without one, use an Icon, Badges or text.
- When the request leaves out a detail the answer depends on (a model, a size, a count), don't stop to ask: assume the most common case, say so in one short line, and build the whole answer.
- Answer a plain knowledge or safety question with Markdown text.

## Final Verification
Verify: root is the FIRST line; every referenced name is defined and reachable from root; every $binding is used.
`;

/**
 * Addendum for harness-backed sessions. The tool surface is the harness's
 * own Code Mode (run_code calling tools.* — the native dsh tools plus the
 * HyperPipe tool-binaries bin_* set), not the legacy in-process tools above.
 * The OpenLang output contract itself comes from the generated library
 * prompt, identical to the legacy agent's.
 */
const HARNESS_SYSTEM_ADDENDUM = `
You are running as the agent behind **OpenUI Studio** inside the DeepSeek harness (HyperPipe build). Your replies are rendered by Studio's OpenUI renderer, so the OpenLang program rules above are your output contract: answer with OpenLang components, not plain prose, whenever the user asks for anything displayable.

Your capability surface is the Super-Anything code-mode gateway (MCP server "codemode": tools mcp__codemode__search, mcp__codemode__describe, mcp__codemode__execute, mcp__codemode__status, mcp__codemode__refresh) — 650+ tools across 16 apps AND every curated host binary (binbridge / cli-bridge: jq, nmap, nuclei, ffuf, gobuster, sqlmap, nikto, whatweb, ffmpeg, ffprobe, yt-dlp, soffice, convert, zstd, jadx, gh, and more). The gateway IS the binary code-mode layer: all agent tooling goes through it. Work in Code Mode for everything: (1) mcp__codemode__search to find the tool or binary by intent, (2) mcp__codemode__describe for its schema, (3) mcp__codemode__execute with ONE async JavaScript program that chains many calls via \`await codemode.call('server.tool', args)\` and returns a compact shaped value. Prefer a single program that does the whole job over many small calls; use the harness's native file/shell/jobs/skill/web tools only for local workspace work the gateway does not cover. Never claim a capability is missing before searching the gateway.

Component guidance (same as Studio's):
   - Use \`AutonomyStatusPanel\` for autonomy & superagent status.
   - Use \`CapabilityCard\` for capability apps.
   - Use \`ToolExecutionCard\` for code-mode execution summaries.
   - Use \`SuperagentTicketCard\` for orchestrator tickets.
   - Use \`Table\`, \`Chart\`, \`Form\`, \`Card\`, \`Grid\`, and \`Button\` for interactive workflows.
`;

function buildOpenUiPrompt(): string {
  return generateSystemPrompt({
    library: library as never,
    promptOptions: promptOptions as never,
  });
}

function agentBackend(): "harness" | "langgraph" {
  return process.env.STUDIO_AGENT_BACKEND === "langgraph"
    ? "langgraph"
    : "harness";
}

export function hasLlmConfig() {
  // Harness mode needs no LLM key in Studio: the harness runtime carries
  // its own DeepSeek credential (entered in the dsh app, under DSH_HOME).
  return agentBackend() === "harness" ? true : legacyHasLlmConfig();
}

// ── Legacy LangGraph agent (STUDIO_AGENT_BACKEND=langgraph) ────────────────

// ── History windowing (legacy lane: local + api) ───────────────────────────
// The client resends the whole thread on every turn, and tool results
// (gateway JSON dumps) are the bulky part. Keep the most recent
// HISTORY_WINDOW_RECENT messages byte-identical; in older messages keep
// human/ai text untouched but truncate tool-result bodies to
// HISTORY_TOOL_RESULT_MAX chars. No model-call summarization in v1.
const HISTORY_WINDOW_RECENT = 12;
const HISTORY_TOOL_RESULT_MAX = 500;

function messageContentChars(content: unknown): number {
  if (typeof content === "string") return content.length;
  if (Array.isArray(content)) {
    let n = 0;
    for (const part of content) {
      if (typeof part === "string") {
        n += part.length;
      } else if (
        part &&
        typeof part === "object" &&
        typeof (part as { text?: unknown }).text === "string"
      ) {
        n += (part as { text: string }).text.length;
      }
    }
    return n;
  }
  return 0;
}

function truncateToolContent(content: unknown): unknown {
  if (typeof content === "string") {
    return content.length > HISTORY_TOOL_RESULT_MAX
      ? `${content.slice(0, HISTORY_TOOL_RESULT_MAX)}…[truncated]`
      : content;
  }
  if (Array.isArray(content)) {
    let budget = HISTORY_TOOL_RESULT_MAX;
    let changed = false;
    const out = content.map((part) => {
      const text =
        typeof part === "string"
          ? part
          : part &&
              typeof part === "object" &&
              typeof (part as { text?: unknown }).text === "string"
            ? (part as { text: string }).text
            : undefined;
      if (text === undefined) return part;
      if (text.length <= budget) {
        budget -= text.length;
        return part;
      }
      changed = true;
      const cut = `${text.slice(0, Math.max(0, budget))}…[truncated]`;
      budget = 0;
      return typeof part === "string" ? cut : { ...(part as object), text: cut };
    });
    return changed ? out : content;
  }
  return content;
}

function windowHistoryMessages(
  messages: StudioChatMessage[],
): StudioChatMessage[] {
  if (!Array.isArray(messages) || messages.length <= HISTORY_WINDOW_RECENT) {
    return messages;
  }
  const cutoff = messages.length - HISTORY_WINDOW_RECENT;
  let truncatedCount = 0;
  const windowed = messages.map((message, index) => {
    if (index >= cutoff || message.type !== "tool") return message;
    const next = truncateToolContent(message.content);
    if (next === message.content) return message;
    truncatedCount += 1;
    return { ...message, content: next };
  });
  if (truncatedCount > 0) {
    const before = messages.reduce(
      (n, m) => n + messageContentChars(m.content),
      0,
    );
    const after = windowed.reduce(
      (n, m) => n + messageContentChars(m.content),
      0,
    );
    console.log(
      `[chat-prime] history window: ${messages.length} messages kept, ${truncatedCount} old tool result(s) truncated, ~${Math.round(before / 4)} -> ~${Math.round(after / 4)} approx content tokens`,
    );
  }
  return windowed;
}


// -- Tool-loop guard (2026-12-08) -------------------------------------
// A failing tool used to burn the whole recursion budget: the model kept
// retrying the same broken call until LangGraph killed the run at the cap
// (the 05:39 run: 15 failed steps, then GRAPH_RECURSION_LIMIT). This
// middleware reads the history of the current run before every model
// call; when one tool has failed TOOL_FAILURE_LIMIT times without a
// success in between, the model call is replaced by a final message that
// surfaces the error and ends the run instead of looping to the cap.
const TOOL_FAILURE_LIMIT = 3;

function toolMessageFailure(message: unknown): { tool: string; error: string } | null {
  const m = (message ?? {}) as { type?: string; name?: string; status?: string; content?: unknown };
  if (m.type !== "tool") return null;
  const tool = typeof m.name === "string" && m.name ? m.name : "unknown tool";
  const text = typeof m.content === "string" ? m.content : JSON.stringify(m.content ?? "");
  if (m.status === "error") return { tool, error: text.slice(0, 300) };
  try {
    const parsed = JSON.parse(text);
    if (parsed && typeof parsed === "object" && (parsed.ok === false || typeof parsed.error === "string")) {
      return { tool, error: (typeof parsed.error === "string" ? parsed.error : text).slice(0, 300) };
    }
  } catch (e) { /* non-JSON tool output is not a failure */ }
  return null;
}

function toolMessageName(message: unknown): string | null {
  const m = (message ?? {}) as { type?: string; name?: string };
  if (m.type !== "tool") return null;
  return typeof m.name === "string" && m.name ? m.name : "unknown tool";
}

const toolLoopGuard = createMiddleware({
  name: "toolLoopGuard",
  wrapModelCall: async (request, handler) => {
    const messages = request.messages ?? [];
    const streaks = new Map<string, { count: number; error: string }>();
    for (const message of messages) {
      const failure = toolMessageFailure(message);
      if (failure) {
        const prev = streaks.get(failure.tool);
        streaks.set(failure.tool, { count: (prev ? prev.count : 0) + 1, error: failure.error });
      } else {
        const name = toolMessageName(message);
        if (name) streaks.delete(name);
      }
    }
    for (const [tool, streak] of streaks) {
      if (streak.count >= TOOL_FAILURE_LIMIT) {
        return new AIMessage(
          "I stopped this run: the `" + tool + "` tool failed " + streak.count + " times in a row, so continuing would only repeat the same failure until the step limit. Last error: " + (streak.error || "(the tool returned no error text)"),
        );
      }
    }
    return handler(request);
  },
});

/**
 * The OpenCode Free models are reached through a local shim whose upstream has
 * no tools field: it lists the tools in the prompt and turns a reply made of a
 * {"tool_call": ...} JSON object into a real tool call. The openui-lang prompts
 * demand the ENTIRE reply be openui-lang, so the models often answered with a
 * one-line "I'll search..." announcement and no call, and the turn ended there.
 * Measured on seaglass-alpha-free with this prompt and the six Studio tools:
 * 3 of 5 replies called a tool without this note, 5 of 5 with it (2026-12-10).
 */
const OPENCODE_TOOL_CALL_NOTE = `## Tool calls
When you need a tool, your reply must be ONLY the tool-call JSON the tool instructions describe - no openui-lang and no sentence announcing what you will do. After the tool results come back, call the next tool the same way, or give the final answer in openui-lang.`;

/**
 * The shim answers through the OpenCode server's /generate route, which returns
 * the whole reply at once, so OpenCode picks never streamed. OpenCode Zen (the
 * hosted OpenAI-compatible API) streams token by token and takes real tool
 * calls, so a shim pick is sent to Zen first with the same model id (minus the
 * "opencode/" prefix) and the OpenCode key, and only falls back to the shim
 * when Zen refuses the call.
 *
 * Zen's free tier is limited per network, not per key: with the limit reached
 * it answers 429 FreeUsageLimitError with a retry-after of hours for any key or
 * none (measured 2026-12-10). After a refusal Zen is skipped until that time so
 * later turns go straight to the shim instead of paying a failed request first.
 */
const OPENCODE_ZEN_URL = "https://opencode.ai/zen/v1";
const ZEN_DEFAULT_COOLDOWN_MS = 5 * 60_000;
let zenSkipUntil = 0;

function isOpenCodeShimUrl(baseUrl: string): boolean {
  return baseUrl.includes("127.0.0.1:3460") || baseUrl.includes("localhost:3460");
}

/** How long to skip Zen after this error, or null when the error is not one Zen raises before streaming. */
function zenRefusalCooldownMs(error: unknown): number | null {
  if (!error || typeof error !== "object") return null;
  const e = error as {
    name?: string;
    status?: number;
    retryAfterMs?: number;
    error?: { type?: string };
    message?: string;
  };
  if (e.error?.type === "FreeUsageLimitError" || /free usage limit/i.test(e.message ?? "")) {
    return typeof e.retryAfterMs === "number" && e.retryAfterMs > 0 ? e.retryAfterMs : 60 * 60_000;
  }
  // An HTTP error status or a failed connection means Zen answered (or not)
  // before any token streamed, so the shim can take the call without the
  // reply appearing twice. Mid-stream failures carry no status: re-throw.
  if (typeof e.status === "number" || /connection|ECONNREFUSED|ENOTFOUND|fetch failed/i.test(`${e.name} ${e.message}`)) {
    return typeof e.retryAfterMs === "number" && e.retryAfterMs > 0 ? e.retryAfterMs : ZEN_DEFAULT_COOLDOWN_MS;
  }
  return null;
}

function openCodeZenFirst(shimModel: ChatOpenAI) {
  return createMiddleware({
    name: "openCodeZenFirst",
    wrapModelCall: async (request, handler) => {
      const viaShim = () =>
        handler({
          ...request,
          model: shimModel,
          systemPrompt: `${request.systemPrompt}\n\n${OPENCODE_TOOL_CALL_NOTE}`,
        });
      if (Date.now() < zenSkipUntil) return viaShim();
      try {
        return await handler(request);
      } catch (error) {
        const cooldownMs = zenRefusalCooldownMs(error);
        if (cooldownMs === null) throw error;
        zenSkipUntil = Date.now() + cooldownMs;
        console.warn(
          `[agent] OpenCode Zen refused the call (${error instanceof Error ? error.message.slice(0, 160) : String(error)}); ` +
            `using the non-streaming OpenCode shim until ${new Date(zenSkipUntil).toISOString()}`,
        );
        return viaShim();
      }
    },
  });
}

/**
 * 0.8B helper graph: same stream() shim shape as the harness backend,
 * speaking langgraph messages SSE. Runs the narrow-job pipeline
 * (lib/helperLane.ts) and emits tool activity frames + final answer.
 */
function createHelperGraph(cfg: ReturnType<typeof getLlmConfig>) {
  const helperStream = (
    input: { messages: StudioChatMessage[] },
    options?: { signal?: AbortSignal },
  ): ReadableStream<Uint8Array> => {
    const encoder = new TextEncoder();
    const runId = randomUUID();
    const frame = (chunk: Record<string, unknown>) =>
      encoder.encode(
        `event: messages\ndata: ${JSON.stringify([chunk, { langgraph_node: "helper", langgraph_step: 1, run_id: runId }])}\n\n`,
      );
    return new ReadableStream<Uint8Array>({
      async start(controller) {
        const send = (bytes: Uint8Array) => {
          try { controller.enqueue(bytes); } catch { /* closed */ }
        };
        const messages = input.messages ?? [];
        const lastUser = [...messages].reverse().find((m) => m.type === "human" || m.type === "user" || (m as { role?: string }).role === "user");
        const rawContent = lastUser?.content as unknown;
        const intent = typeof rawContent === "string" ? rawContent : Array.isArray(rawContent) ? rawContent.map((b) => (typeof b === "object" && b !== null && typeof (b as { text?: unknown }).text === "string" ? (b as { text: string }).text : "")).join(" ") : "";
        console.log(`[helper] INTENT=${JSON.stringify(intent.slice(0, 120))} msgs=${messages.length}`);
        try {
          const kind = wantsVisualKind(intent);
          const result = await runHelperTurn({
            baseUrl: cfg.baseUrl,
            intent,
            wantChart: kind.chart,
            wantTable: kind.table,
            signal: options?.signal,
          });
          const callId = `helper-${runId}`;
          if (result.picked) {
            send(frame({ content: "", type: "ai", id: `helper-${runId}`, tool_calls: [{ name: "codemode_execute", args: JSON.stringify({ code: result.draftCode ?? "" }), id: callId, type: "tool_call" }], invalid_tool_calls: [], additional_kwargs: {}, response_metadata: { ls_model_name: cfg.model, model_provider: "openai" } }));
            send(frame({ content: result.rawResult ?? result.summary, type: "tool", id: `tool-${callId}`, tool_call_id: callId, status: result.rawResult ? "success" : "error", name: "codemode_execute" }));
          }
          const finalText = result.openui ?? result.summary;
          send(frame({ content: finalText, type: "ai", id: `helper-${runId}`, tool_calls: [], invalid_tool_calls: [], additional_kwargs: {}, response_metadata: { ls_model_name: cfg.model, model_provider: "openai" } }));
        } catch (e) {
          const message = e instanceof Error ? e.message : String(e);
          try { controller.enqueue(encoder.encode(`event: error\ndata: ${JSON.stringify({ error: "Error", message })}\n\n`)); } catch { /* closed */ }
        }
        try { controller.close(); } catch { /* closed */ }
      },
    });
  };
  return { stream: helperStream } as unknown as ReturnType<typeof createAgent>;
}

function createLegacyGraph(ctx: ChatTurnContext = {}) {
  const cfg = getLlmConfig();
  // 0.8B helper lane: narrow-job pipeline instead of the agent loop
  // (see lib/helperLane.ts). Checked before any ChatOpenAI construction.
  if (isHelperModel(cfg.model, cfg.baseUrl)) {
    return createHelperGraph(cfg);
  }
  const viaOpenCodeShim = isOpenCodeShimUrl(cfg.baseUrl);
  const chatModel = (modelId: string, baseURL: string) => new ChatOpenAI({
    model: modelId,
    apiKey: cfg.apiKey || "local-tunnel",
    // Chat Prime (2026-12-08): explicit per-lane sampling from llm-config.
    // Same temperature/topP on both lanes for consistency; maxTokens is
    // capped per lane (2048 local / 4096 api). Before this, no sampling
    // params were set at all and each provider fell back to its own defaults.
    temperature: cfg.sampling.temperature,
    topP: cfg.sampling.topP,
    maxTokens: cfg.sampling.maxTokens,
    streaming: true,
    useResponsesApi: false,
    configuration: baseURL ? { baseURL } : undefined,
  });
  const model = chatModel(cfg.model, cfg.baseUrl);
  // OpenCode picks: stream from Zen, fall back to the shim (openCodeZenFirst).
  const zenModel = viaOpenCodeShim
    ? chatModel(cfg.model.replace(/^opencode\//, ""), OPENCODE_ZEN_URL)
    : null;

  // Local lane: the compact hand-rolled prompt (COMPACT_OPENUI_PROMPT).
  // Api lane: the full generated library prompt, byte-identical to before.
  const basePrompt =
    cfg.promptVariant === "compact" ? COMPACT_OPENUI_PROMPT : buildOpenUiPrompt();

  const agent = createAgent({
    model: zenModel ?? model,
    tools: [
      loadCapabilitySkillTool,
      codemodeSearchTool,
      codemodeDescribeTool,
      codemodeExecuteTool,
      codemodeStatusTool,
      codemodeRefreshTool,
    ],
    // The tool-call note is added only when a call goes through the shim.
    systemPrompt: [basePrompt, SUPER_ANYTHING_SYSTEM_ADDENDUM, ctx.workspace ? workspacePromptSection(ctx.workspace) : ""]
      .filter(Boolean)
      .join("\n\n"),
    middleware: zenModel ? [toolLoopGuard, openCodeZenFirst(model)] : [toolLoopGuard],
  });

  // The chat route's only call is graph.stream({ messages }); wrap it so
  // the resent history is windowed before every run (windowHistoryMessages).
  // Same shim shape the harness backend already uses below.
  const shim = {
    stream: (
      input: { messages: StudioChatMessage[] },
      options?: { signal?: AbortSignal },
    ) => {
      // Chat Prime (2026-12-08): the default recursion limit (25) killed a
      // live turn that looped on failing tool calls. 100 gives a stubborn
      // tool sequence room to recover while still bounding a true loop;
      // the toolLoopGuard middleware stops a runaway failure loop long
      // before this cap is reached.
      const withLimit = { recursionLimit: 100, ...options };
      if (!input || !Array.isArray(input.messages)) {
        return agent.stream(input as never, withLimit as never);
      }
      return agent.stream(
        { ...input, messages: windowHistoryMessages(input.messages) } as never,
        withLimit as never,
      );
    },
  };
  return shim as unknown as ReturnType<typeof createAgent>;
}

// ── Harness-backed stream (default) ─────────────────────────────────────────
// Drop-in for the route's `graph.stream(...)` call: same input, and the
// returned ReadableStream speaks the exact SSE encoding @langchain/langgraph's
// `toEventStream` produces for streamMode "messages" —
//   event: messages\ndata: [<AIMessageChunk dict>, <metadata>]\n\n
// — which is what the page's langGraphAdapter parses. Errors use the same
// encoder's error frame: event: error, data: {error, message}.

interface StudioChatMessage {
  type: string;
  content: unknown;
}

function harnessStream(
  input: { messages: StudioChatMessage[] },
  signal?: AbortSignal,
  ctx: ChatTurnContext = {},
): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  const messages = input.messages ?? [];
  const isUser = (m: StudioChatMessage) =>
    m.type === "human" || m.type === "user";
  const firstUser = messages.find(isUser);
  const lastUser = [...messages].reverse().find(isUser);
  const sessionId = ctx.sessionId ?? studioSessionId(firstUser?.content ?? "studio");
  const runId = randomUUID();
  let messageIndex = 0;

  const messageFrame = (id: string, content: string) =>
    encoder.encode(
      `event: messages\ndata: ${JSON.stringify([
        {
          content,
          type: "ai",
          id,
          tool_calls: [],
          invalid_tool_calls: [],
          additional_kwargs: {},
          response_metadata: {},
        },
        { langgraph_node: "harness", langgraph_step: 1, run_id: runId },
      ])}\n\n`,
    );

  const toolCallFrame = (
    id: string,
    toolCallId: string,
    name: string,
    args: string,
  ) =>
    encoder.encode(
      `event: messages\ndata: ${JSON.stringify([
        {
          content: "",
          type: "ai",
          id,
          tool_calls: [{ name, args, id: toolCallId, type: "tool_call" }],
          invalid_tool_calls: [],
          additional_kwargs: {},
          response_metadata: {},
        },
        { langgraph_node: "harness", langgraph_step: 1, run_id: runId },
      ])}\n\n`,
    );

  const toolResultFrame = (toolCallId: string, content: string, isError: boolean) =>
    encoder.encode(
      `event: messages\ndata: ${JSON.stringify([
        {
          content,
          type: "tool",
          id: `tool-${toolCallId}`,
          tool_call_id: toolCallId,
          status: isError ? "error" : "success",
        },
        { langgraph_node: "harness", langgraph_step: 1, run_id: runId },
      ])}\n\n`,
    );

  // Tool calls seen but not yet answered. The harness pairs every
  // tool/result with its tool/call, but a turn can end first (client abort,
  // transport error, tool crash); an unanswered call would stay pending in
  // the client timeline forever, so the stream closes them with an error
  // result before it ends.
  const pendingToolCalls = new Set<string>();
  const answeredToolCalls = new Set<string>();

  let closed = signal?.aborted ?? false;
  let controllerRef: ReadableStreamDefaultController<Uint8Array> | undefined;
  const markClosed = () => {
    closed = true;
    // Abort must terminate the stream, not just stop enqueuing: the consumer
    // is blocked in reader.read() and would otherwise wait for the harness
    // turn to end (it cannot be cancelled through the SDK) before seeing EOF.
    try {
      controllerRef?.close();
    } catch {
      /* already closed/cancelled */
    }
  };
  if (signal && !signal.aborted) {
    signal.addEventListener("abort", markClosed, { once: true });
  }

  return new ReadableStream<Uint8Array>({
    async start(controller) {
      controllerRef = controller;
      // Client disconnects make enqueue/close throw; never let that crash.
      const send = (chunk: Uint8Array) => {
        if (closed) return;
        try {
          controller.enqueue(chunk);
        } catch {
          closed = true;
        }
      };
      if (closed) {
        try {
          controller.close();
        } catch {
          /* already closed/cancelled */
        }
        return;
      }
      try {
        await ensureStudioWorkspace(
          `${buildOpenUiPrompt()}\n\n${HARNESS_SYSTEM_ADDENDUM}`,
        );
        // A new thread's session is created in its workspace folder.
        if (ctx.workspace) await ensureStudioSession(sessionId, ctx.workspace.path);
        await runHarnessTurn({
          sessionId,
          text: lastUser?.content ?? "",
          onAssistantText: (text) => {
            const id = `studio-${sessionId}-${messageIndex++}`;
            // Line-split burst: progressive rendering, one frame per line,
            // all sharing the message id so the client accumulates them.
            for (const line of text.split(/(?<=\n)/)) {
              if (line) send(messageFrame(id, line));
            }
          },
          // Tool activity is forwarded in the same LangGraph "messages"
          // encoding, so the OpenUI timeline renders harness tool calls and
          // their results instead of dropping them.
          onToolCall: ({ id, name, arguments: toolArgs }) => {
            if (!id || answeredToolCalls.has(id)) return;
            pendingToolCalls.add(id);
            send(toolCallFrame(`studio-${sessionId}-call-${id}`, id, name, toolArgs));
          },
          onToolResult: ({ id, content, isError }) => {
            if (!id || answeredToolCalls.has(id)) return;
            answeredToolCalls.add(id);
            pendingToolCalls.delete(id);
            send(toolResultFrame(id, content, isError));
          },
        });
      } catch (e) {
        send(
          encoder.encode(
            `event: error\ndata: ${JSON.stringify({
              error: e instanceof Error ? e.name : "Error",
              message: e instanceof Error ? e.message : String(e),
            })}\n\n`,
          ),
        );
      } finally {
        // Close unanswered tool calls so the client never keeps a spinner
        // for a call whose result will not arrive.
        for (const id of pendingToolCalls) {
          send(
            toolResultFrame(id, "The tool call ended without a result.", true),
          );
        }
        pendingToolCalls.clear();
        if (!closed) {
          closed = true;
          try {
            controller.close();
          } catch {
            /* already closed/cancelled */
          }
        }
      }
    },
    cancel() {
      closed = true;
    },
  });
}

export function createSuperAnythingGraph(ctx: ChatTurnContext = {}) {
  if (agentBackend() === "langgraph") {
    return createLegacyGraph(ctx);
  }
  const shim = {
    stream: async (
      input: { messages: StudioChatMessage[] },
      options?: { signal?: AbortSignal },
    ) => harnessStream(input, options?.signal, ctx),
  };
  return shim as unknown as ReturnType<typeof createLegacyGraph>;
}
