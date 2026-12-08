import { randomUUID } from "node:crypto";
import {
  getLlmConfig,
  hasLlmConfig as legacyHasLlmConfig,
} from "@/lib/llm-config";
import {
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
import { tool } from "@langchain/core/tools";
import { ChatOpenAI } from "@langchain/openai";
import { generateSystemPrompt } from "@openuidev/lang-core";
import { createAgent } from "langchain";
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

function createLegacyGraph() {
  const cfg = getLlmConfig();
  const model = new ChatOpenAI({
    model: cfg.model,
    apiKey: cfg.apiKey || "local-tunnel",
    streaming: true,
    useResponsesApi: false,
    configuration: cfg.baseUrl ? { baseURL: cfg.baseUrl } : undefined,
  });

  const basePrompt = generateSystemPrompt({
    library: library as never,
    promptOptions: promptOptions as never,
  });

  return createAgent({
    model,
    tools: [
      loadCapabilitySkillTool,
      codemodeSearchTool,
      codemodeDescribeTool,
      codemodeExecuteTool,
      codemodeStatusTool,
      codemodeRefreshTool,
    ],
    systemPrompt: `${basePrompt}\n\n${SUPER_ANYTHING_SYSTEM_ADDENDUM}`,
  });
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
): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  const messages = input.messages ?? [];
  const isUser = (m: StudioChatMessage) =>
    m.type === "human" || m.type === "user";
  const firstUser = messages.find(isUser);
  const lastUser = [...messages].reverse().find(isUser);
  const sessionId = studioSessionId(firstUser?.content ?? "studio");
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

export function createSuperAnythingGraph() {
  if (agentBackend() === "langgraph") {
    return createLegacyGraph();
  }
  const shim = {
    stream: async (
      input: { messages: StudioChatMessage[] },
      options?: { signal?: AbortSignal },
    ) => harnessStream(input, options?.signal),
  };
  return shim as unknown as ReturnType<typeof createLegacyGraph>;
}
