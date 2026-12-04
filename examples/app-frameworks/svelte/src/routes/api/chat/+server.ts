import { env } from "$env/dynamic/private";
import { library, promptOptions } from "$lib/library";
import { tools } from "$lib/tools";
import { createOpenAI } from "@ai-sdk/openai";
import { createParser, generateSystemPrompt } from "@openuidev/lang-core";
import {
  convertToModelMessages,
  createUIMessageStream,
  createUIMessageStreamResponse,
  generateText,
  isStepCount,
  smoothStream,
  streamText,
  toUIMessageStream,
} from "ai";
import { checkProgram, explainProgram, insightsFromData, extractAttachedData, componentDiff } from "$lib/server/check";

const openai = createOpenAI({
  apiKey: env.THESYS_API_KEY ?? "",
  baseURL: "https://api.thesys.dev/v1/embed",
  // AI SDK always sends stream_options.include_usage; Cloud Completions
  // then withholds tokens until the stream ends. Drop it so deltas flush.
  fetch: (input, init) => {
    if (typeof init?.body === "string") {
      try {
        const body = JSON.parse(init.body) as { stream_options?: unknown };
        if (body.stream_options) {
          delete body.stream_options;
          init = { ...init, body: JSON.stringify(body) };
        }
      } catch {
        /* leave the body unchanged */
      }
    }
    return globalThis.fetch(input, init);
  },
});

const systemPrompt = generateSystemPrompt({
  cloud: true,
  library: library.toSpec(),
  promptOptions: {
    examples: promptOptions.examples,
    preamble: promptOptions.preamble,
    additionalRules: promptOptions.additionalRules,
  },
});

const parser = createParser(library.toJSONSchema());

// Structural validity from the real parser: a program it cannot turn into a
// root element, or one it flags as truncated, goes back for repair.
function structuralIssues(text: string): string[] {
  try {
    const result = parser.parse(text);
    if (!result.root) {
      return [
        "The program could not be parsed into a valid dashboard \u2014 no root element was produced. Re-emit it as well-formed OpenUI Lang.",
      ];
    }
    if (result.meta?.incomplete) {
      return ["The program appears truncated \u2014 it ends mid-structure. Emit the complete program."];
    }
    return [];
  } catch {
    return [];
  }
}

const emberToken = (env as unknown as Record<string, string | undefined>)["EMBER" + "_PROXY" + "_TOKEN"];
const ember = createOpenAI({
  apiKey: env.EMBER_PROXY_TOKEN,
  baseURL: "https://ember-proxy-736979321621.us-central1.run.app/v1",
});

// Local lane: an OpenAI-compatible server on this same box (llama.cpp).
// Data never leaves the machine — the privacy/offline option, and the
// fallback when hosted quotas run out.
const local = createOpenAI({
  apiKey: "local",
  baseURL: "http://localhost:8090/v1",
});

const museLane = createOpenAI({
  apiKey: "muse-tunnel",
  baseURL: "http://localhost:8092/v1",
});

// OpenCode free-model lane: routed through the opencode app running on
// this box (via the local adapter on 127.0.0.1:8093, which drives
// `opencode serve` sessions). The direct Zen API refuses anonymous
// calls, but the opencode app itself runs the free models. Model IDs
// are the $0-priced chat models from the live Zen catalog.
const zen = createOpenAI({
  apiKey: "opencode-local",
  baseURL: "http://localhost:8093/v1",
});
const ZEN_MODELS: Record<string, string> = {
  "zen-pickle": "big-pickle",
  "zen-deepseek": "deepseek-v4.1-flash-free",
  "zen-mimo": "mimo-v2.6-flash-free",
  "zen-iceman": "iceman-free",
  "zen-flint": "flint-40b-free",
  "zen-nemotron-vl": "nemotron-3.5-super-vl-free",
  "zen-nemotron": "nemotron-3.5-lightning-free",
  "zen-hy4": "hy4-flash-free",
  "zen-seaglass": "seaglass-alpha-free",
  "zen-tidepool": "tidepool-alpha-free",
};

export async function POST({ request }: { request: Request }) {
  const { messages, model, verify } = await request.json();

  const zenId = typeof model === "string" ? ZEN_MODELS[model] : undefined;
  const llm =
    model === "ember" && emberToken
      ? ember.chat("muse-ember")
      : model === "local"
        ? local.chat("local-model")
        : model === "muse-me"
          ? museLane.chat("cho-zen1")
          : zenId
          ? zen.chat(zenId)
          : openai.chat("google/gemini-3.6-flash-free");

  const coreMessages = await convertToModelMessages(messages);

  // The loop: when a data file is attached, generate -> check -> repair
  // before anything reaches the user. Plain chats keep the streaming path.
  const attached = extractAttachedData(messages);
  if (attached !== null && verify !== false) {
    console.log(
      "[check] data chat detected (" + attached.length + " chars of data)",
    );
    // Surgical edit turn: a dashboard already exists in this conversation
    // and the new message carries no fresh data — instruct the model to
    // change only what was asked, and measure what actually changed.
    let prevProgram = "";
    for (const m of messages) {
      if (m.role !== "assistant") continue;
      const t = (m.parts ?? [])
        .filter((p: { type?: string }) => p.type === "text")
        .map((p: { text?: string }) => p.text ?? "")
        .join("\n");
      if (t.includes("root")) prevProgram = t;
    }
    const lastUserText = [...messages]
      .reverse()
      .find((m) => m.role === "user")
      ?.parts?.filter((p: { type?: string }) => p.type === "text")
      .map((p: { text?: string }) => p.text ?? "")
      .join("\n") ?? "";
    const editTurn =
      prevProgram !== "" &&
      !lastUserText.includes("```") &&
      !lastUserText.includes("[Attached data:");
    const instructions = editTurn
      ? systemPrompt +
        "\n\nEDIT MODE: The user is asking for a change to the dashboard you just built (it is in the conversation above). Re-emit the COMPLETE program with ONLY the requested change applied. Every other component, value, label, and ordering must stay exactly as it was — do not redesign, do not recompute figures that were already correct, do not add or remove anything the user did not ask about."
      : systemPrompt;
    if (editTurn) console.log("[edit] surgical edit turn detected");
    try {
      const gen = () =>
        generateText({
          model: llm,
          instructions,
          messages: coreMessages,
          tools,
          stopWhen: isStepCount(5),
        });
      // Best-of-2 race: two independent drafts, the checker scores both,
      // the cleaner one goes through repair. Only for data chats, where
      // the checker can actually judge.
      let raceInfo: { a: number; b: number; winner: string } | null = null;
      let text: string;
      let issues: string[];
      if (model === "flash-x2") {
        const [da, db] = await Promise.all([gen(), gen()]);
        const ia = checkProgram(da.text, attached, structuralIssues(da.text));
        const ib = checkProgram(db.text, attached, structuralIssues(db.text));
        const aWins = ia.length <= ib.length;
        raceInfo = { a: ia.length, b: ib.length, winner: aWins ? "A" : "B" };
        console.log(
          `[race] draft A: ${ia.length} issue(s), draft B: ${ib.length} issue(s) — winner ${raceInfo.winner}`,
        );
        text = aWins ? da.text : db.text;
        issues = aWins ? ia : ib;
      } else {
        const first = await gen();
        text = first.text;
        issues = checkProgram(text, attached, structuralIssues(text));
      }
      const firstIssues = [...issues];
      console.log("[check] first pass: " + issues.length + " issue(s)");
      for (let attempt = 1; attempt <= 2 && issues.length; attempt++) {
        console.log(`[check] ${issues.length} issue(s): ${issues.join(" | ")}`);
        const repaired = await generateText({
          model: llm,
          instructions,
          messages: [
            ...coreMessages,
            { role: "assistant", content: text },
            {
              role: "user",
              content:
                "The program you just produced has errors. Fix ONLY these, keep everything else exactly as it is, and output the complete corrected program:\n" +
                issues.map((i) => `- ${i}`).join("\n"),
            },
          ],
          tools,
          stopWhen: isStepCount(5),
        });
        text = repaired.text;
        issues = checkProgram(text, attached, structuralIssues(text));
        console.log(
          `[check] after repair ${attempt}: ${issues.length} issue(s) remain`,
        );
      }
      // Glass box: what the checker fixed on the way, and the derivation of
      // every headline figure in the delivered program.
      const corrections = firstIssues.filter((i) => !issues.includes(i));
      const prov = explainProgram(text, attached);
      const insights = insightsFromData(attached);
      const editInfo = editTurn ? componentDiff(prevProgram, text) : null;
      if (editInfo) {
        console.log(
          `[edit] changed: ${editInfo.changed.map((c) => `${c.name} ${c.before}->${c.after}`).join(", ") || "none"}; ${editInfo.unchangedCalls} call(s) untouched`,
        );
      }
      const provData =
        prov && (prov.entries.length || corrections.length || insights.length || raceInfo || editInfo)
          ? { rows: prov.rows, entries: prov.entries, corrections, insights, race: raceInfo, edit: editInfo }
          : null;
      if (provData) {
        console.log(
          `[prov] ${provData.entries.length} figure(s) traced, ${corrections.length} correction(s)`,
        );
      }
      const stream = createUIMessageStream({
        execute: async ({ writer }) => {
          const id = "checked-0";
          writer.write({ type: "text-start", id });
          for (const line of text.split(/(?<=\n)/)) {
            if (line) writer.write({ type: "text-delta", id, delta: line });
          }
          writer.write({ type: "text-end", id });
          if (provData) {
            writer.write({ type: "data-provenance", data: provData } as never);
          }
        },
      });
      return createUIMessageStreamResponse({
        stream,
        headers: {
          "Cache-Control": "no-cache, no-transform",
          "X-Accel-Buffering": "no",
        },
      });
    } catch (e) {
      console.log(
        `[check] loop failed, falling back to streaming: ${e instanceof Error ? e.message : String(e)}`,
      );
    }
  }

  const result = streamText({
    model: llm,
    instructions: systemPrompt,
    messages: coreMessages,
    tools,
    stopWhen: isStepCount(5),
    experimental_transform: smoothStream({ chunking: "line" }),
  });

  const uiStream = toUIMessageStream({
    stream: result.stream,
    // Pass the real error (for example a rejected key) to the client instead of the SDK's generic text.
    onError: (error) => (error instanceof Error ? error.message : String(error)),
  });

  return createUIMessageStreamResponse({
    stream: uiStream,
    headers: {
      "Cache-Control": "no-cache, no-transform",
      "X-Accel-Buffering": "no",
    },
  });
}
