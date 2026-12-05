/**
 * Autofix — repair an OpenUI Lang generation before it renders.
 *
 * https://www.openui.com/docs/gateway/api/autofix
 *
 * The Autofix endpoint is OpenAI Chat Completions compatible but does not
 * stream. The component library goes first as a system turn written by
 * generateSystemPrompt (the API reads the library from that turn only), then
 * the conversation that produced the generation, then the generation itself
 * as the last assistant turn. The answer is a chat completion whose
 * `fix_summary.status` is "already_valid", "fixed", or "fix_failed".
 */
import { env } from "$env/dynamic/private";
import { library } from "$lib/library";
import { generateSystemPrompt } from "@openuidev/lang-core";
import OpenAI from "openai";
import type {
  ChatCompletion,
  ChatCompletionMessageParam,
} from "openai/resources/chat/completions";

export type AutofixStatus = "already_valid" | "fixed" | "fix_failed";

export interface AutofixResult {
  status: AutofixStatus;
  /** The program to render: the input when already valid, the repaired one when fixed, null when the fix failed. */
  content: string | null;
  /** Human-readable diagnostics from fix_summary, for the server log. */
  fixed: string[];
  unfixed: string[];
}

type FixError = { code?: string; message?: string };
type AutofixSummary = {
  status?: string;
  fixed_errors?: FixError[];
  unfixed_errors?: FixError[];
};
type AutofixCompletion = ChatCompletion & { fix_summary?: AutofixSummary };

const AUTOFIX_BASE_URL = "https://api.thesys.dev/v1/autofix";
const AUTOFIX_MODEL = "openui/autofix";
const MAX_CONTEXT_TURNS = 20;
const MAX_CONTEXT_CHARS = 8_000;
const MAX_TURN_CHARS = 4_000;

let client: OpenAI | null = null;

function autofixClient(apiKey: string): OpenAI {
  client ??= new OpenAI({ apiKey, baseURL: AUTOFIX_BASE_URL });
  return client;
}

/**
 * The library, in the form Autofix reads it. `library.toSpec()` is this
 * app's OpenUI spec: there is no separate openui.spec.json on disk, the
 * spec is derived from the same component definitions the renderer uses.
 */
let libraryTurn: ChatCompletionMessageParam | null = null;
function specTurn(): ChatCompletionMessageParam {
  libraryTurn ??= {
    role: "system",
    content: generateSystemPrompt({ cloud: true, library: library.toSpec() }),
  };
  return libraryTurn;
}

function textOf(content: unknown): string {
  if (typeof content === "string") return content;
  if (!Array.isArray(content)) return "";
  return content
    .map((part) =>
      part && typeof part === "object" && (part as { type?: string }).type === "text"
        ? String((part as { text?: unknown }).text ?? "")
        : "",
    )
    .join("");
}

/**
 * The conversation the model saw, reduced to role + text: the fix has to keep
 * what the user asked for, but tool calls, files and data blobs are noise here.
 * Capped at 20 turns and 8,000 characters, newest turn kept first.
 */
export function contextTurns(
  messages: readonly { role: string; content: unknown }[],
): ChatCompletionMessageParam[] {
  const turns = messages
    .filter((m) => m.role === "user" || m.role === "assistant")
    .map((m) => ({ role: m.role as "user" | "assistant", content: textOf(m.content).trim() }))
    .filter((m) => m.content !== "")
    .slice(-MAX_CONTEXT_TURNS);

  const kept: typeof turns = [];
  let budget = MAX_CONTEXT_CHARS;
  for (const turn of [...turns].reverse()) {
    if (budget <= 0) break;
    const room = Math.min(budget, MAX_TURN_CHARS);
    const content =
      turn.content.length > room
        ? turn.content.slice(0, room) + "\n\u2026[truncated]"
        : turn.content;
    kept.unshift({ ...turn, content });
    budget -= content.length;
  }
  return kept;
}

function summarize(errors: FixError[] | undefined): string[] {
  return (errors ?? [])
    .map((e) => [e.code, e.message].filter(Boolean).join(": "))
    .filter(Boolean);
}

/**
 * Ask Autofix to repair one completed OpenUI Lang generation.
 * Throws on transport/API errors; callers decide whether to render the
 * original generation or surface the failure.
 */
export async function autofixGeneration(opts: {
  generation: string;
  messages: readonly { role: string; content: unknown }[];
  signal?: AbortSignal;
}): Promise<AutofixResult> {
  const apiKey = env.THESYS_API_KEY;
  if (!apiKey) {
    console.warn("[autofix] THESYS_API_KEY is not set — rendering the generation unfixed");
    return { status: "already_valid", content: opts.generation, fixed: [], unfixed: [] };
  }

  const request = {
    model: AUTOFIX_MODEL,
    // Never stream: the endpoint only answers with a complete chat completion.
    messages: [
      specTurn(),
      ...contextTurns(opts.messages),
      { role: "assistant", content: opts.generation },
    ] satisfies ChatCompletionMessageParam[],
  };

  const completion = (await autofixClient(apiKey).chat.completions.create(
    request,
    { signal: opts.signal },
  )) as AutofixCompletion;

  const summary = completion.fix_summary;
  const status = summary?.status;
  const content = completion.choices?.[0]?.message?.content ?? null;
  const fixed = summarize(summary?.fixed_errors);
  const unfixed = summarize(summary?.unfixed_errors);

  if (status === "fix_failed") {
    console.log(`[autofix] fix_failed — ${unfixed.join(" | ") || "no diagnostics"}`);
    return { status, content: null, fixed, unfixed };
  }
  if (status === "fixed" || status === "already_valid") {
    console.log(
      `[autofix] ${status} — ${opts.generation.length} → ${content?.length ?? 0} chars`,
    );
    return { status, content: content ?? opts.generation, fixed, unfixed };
  }
  // An unexpected answer (older endpoint, changed schema): keep what the model
  // produced rather than dropping a renderable program.
  console.warn(`[autofix] unexpected fix_summary.status=${String(status)} — rendering unfixed`);
  return { status: "already_valid", content: opts.generation, fixed, unfixed };
}

function errorText(result: AutofixResult): string {
  const detail = result.unfixed.length ? ": " + result.unfixed.join("; ") : "";
  return `Autofix could not repair this OpenUI Lang generation${detail}`;
}

/** Split a repaired program into SSE-sized deltas. */
function chunksOf(text: string, size = 400): string[] {
  return text.match(new RegExp(`[\\s\\S]{1,${size}}`, "g")) ?? [];
}

/**
 * Buffer the streamed program, fix it once the model is done, then emit the
 * repaired text. Non-text parts (tool chips, provenance) pass straight
 * through: the UI renders them above the program, so the order is unchanged.
 */
export function autofixTransform(opts: {
  messages: readonly { role: string; content: unknown }[];
  signal?: AbortSignal;
}): TransformStream<any, any> {
  let generation = "";
  let textId = "autofix-0";

  return new TransformStream({
    async transform(chunk: any, controller) {
      switch (chunk?.type) {
        case "text-start":
          if (typeof chunk.id === "string") textId = chunk.id;
          return;
        case "text-delta":
          generation += typeof chunk.delta === "string" ? chunk.delta : "";
          return;
        case "text-end":
          return;
        case "finish": {
          let result: AutofixResult | null = null;
          if (generation.trim()) {
            try {
              result = await autofixGeneration({
                generation,
                messages: opts.messages,
                signal: opts.signal,
              });
            } catch (e) {
              console.log(
                `[autofix] request failed — rendering unfixed: ${e instanceof Error ? e.message : String(e)}`,
              );
              result = null;
            }
          }
          if (result?.status === "fix_failed") {
            controller.enqueue({ type: "error", errorText: errorText(result) });
          } else {
            const text = result?.content ?? generation;
            if (text) {
              controller.enqueue({ type: "text-start", id: textId });
              for (const delta of chunksOf(text)) {
                controller.enqueue({ type: "text-delta", id: textId, delta });
              }
              controller.enqueue({ type: "text-end", id: textId });
            }
          }
          controller.enqueue(chunk);
          return;
        }
        default:
          controller.enqueue(chunk);
      }
    },
  });
}
