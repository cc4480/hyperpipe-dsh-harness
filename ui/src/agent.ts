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

Code-mode workflow:
1. For app discovery or playbooks, call \`load_capability_skill\` (pass \`"all"\` to list all 16 apps, or an app name like \`"autonomy-anything"\`, \`"superagent"\`, \`"alterego"\`, \`"rea"\`).
2. Use \`codemode_search\` to find tools by intent, \`codemode_describe\` to inspect schemas before calling, and \`codemode_execute\` to run JavaScript calling \`await codemode.call('server.tool', args)\`.
3. Always render rich, interactive OpenUI Lang components instead of plain walls of text:
   - Use \`AutonomyStatusPanel\` for autonomy-anything & superagent status.
   - Use \`CapabilityCard\` for capability apps.
   - Use \`ToolExecutionCard\` for codemode execution summaries.
   - Use \`SuperagentTicketCard\` for orchestrator tickets.
   - Use \`Table\`, \`Chart\`, \`Form\`, \`Card\`, \`Grid\`, and \`Button\` for interactive workflows.
`;

export function hasLlmConfig(): boolean {
  return Boolean(process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY.trim().length > 0);
}

export function createSuperAnythingGraph() {
  const model = new ChatOpenAI({
    model: process.env.OPENAI_MODEL ?? "gpt-4o",
    apiKey: process.env.OPENAI_API_KEY || "missing-key",
    streaming: true,
    useResponsesApi: false,
    configuration: process.env.OPENAI_BASE_URL
      ? { baseURL: process.env.OPENAI_BASE_URL }
      : undefined,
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
