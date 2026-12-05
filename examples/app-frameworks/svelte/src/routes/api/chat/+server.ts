import { env } from "$env/dynamic/private";
import { library, promptOptions } from "$lib/library";
import { tools } from "$lib/tools";
import {
  DEFAULT_MODEL,
  laneForModel,
  modelChain,
  modelInfo,
  profileGuidance,
  type ModelProfile,
} from "$lib/models";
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
import { autofixGeneration, autofixTransform, type AutofixResult } from "$lib/server/autofix";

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

interface ResolvedModel {
  id: string;
  llm: ReturnType<typeof openai.chat>;
  profile: ModelProfile;
}

function resolveLlm(id: string): ResolvedModel {
  const info = modelInfo(id);
  const zenId = ZEN_MODELS[info.id];
  if (info.id === "ember" && emberToken) {
    return { id: info.id, llm: ember.chat("muse-ember"), profile: info.profile };
  }
  if (info.id === "local") {
    return { id: info.id, llm: local.chat("local-model"), profile: info.profile };
  }
  if (info.id === "muse-me") {
    return { id: info.id, llm: museLane.chat("cho-zen1"), profile: info.profile };
  }
  if (zenId) {
    return { id: info.id, llm: zen.chat(zenId), profile: info.profile };
  }
  return {
    id: DEFAULT_MODEL,
    llm: openai.chat("google/gemini-3.6-flash-free"),
    profile: modelInfo(DEFAULT_MODEL).profile,
  };
}

// Some reasoning-capable free lanes reject an explicit temperature; only
// send it where the provider accepts it.
function sampling(id: string) {
  const info = modelInfo(id);
  if (laneForModel(id) === "zen") return { maxOutputTokens: info.maxOutputTokens };
  return { temperature: info.temperature, maxOutputTokens: info.maxOutputTokens };
}

function instructionsFor(id: string, editMode: boolean): string {
  const info = modelInfo(id);
  let text = systemPrompt + "\n\n" + profileGuidance(info.profile);
  if (editMode) {
    text +=
      "\n\nEDIT MODE: The user is asking for a change to the dashboard you just built (it is in the conversation above). Re-emit the COMPLETE program with ONLY the requested change applied. Every other component, value, label, and ordering must stay exactly as it was — do not redesign, do not recompute figures that were already correct, do not add or remove anything the user did not ask about.";
  }
  return text;
}

// Autofix refused the generation: render nothing and let the client's
// existing "model could not finish" fallback take over with the diagnostics.
function autofixFallback(result: AutofixResult) {
  const detail = result.unfixed.length ? ": " + result.unfixed.join("; ") : "";
  const stream = createUIMessageStream({
    execute: ({ writer }) => {
      writer.write({
        type: "error",
        errorText: "Autofix could not repair this OpenUI Lang generation" + detail,
      });
    },
  });
  return createUIMessageStreamResponse({
    stream,
    headers: { "Cache-Control": "no-cache, no-transform", "X-OUI-Autofix": "fix_failed" },
  });
}

function friendlyError(e: unknown): string {
  const raw = e instanceof Error ? e.message : String(e);
  if (/free-model requests|quota|rate.?limit|429/i.test(raw)) {
    return (
      raw +
      "\n\nTip: switch model in the header (DeepSeek V4.1 Flash is usually available) or retry automatically with a fallback lane."
    );
  }
  return raw;
}

export async function POST({ request }: { request: Request }) {
  const { messages, model, verify } = await request.json();
  const requested = typeof model === "string" && model ? model : DEFAULT_MODEL;
  const primary = resolveLlm(requested);
  const chain = modelChain(requested);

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
    if (editTurn) console.log("[edit] surgical edit turn detected");
    try {
      let usedId = primary.id;
      let usedProfile = primary.profile;
      let text = "";
      let issues: string[] = [];
      let lastError: unknown = null;

      // Try the chosen lane, then each fallback, before anything streams.
      for (const id of chain) {
        const cand = resolveLlm(id);
        const instructions = instructionsFor(cand.id, editTurn);
        const gen = () =>
          generateText({
            model: cand.llm,
            instructions,
            messages: coreMessages,
            tools,
            stopWhen: isStepCount(5),
            ...sampling(cand.id),
          });
        try {
          // Best-of-2 race: two independent drafts, the checker scores both,
          // the cleaner one goes through repair.
          if (cand.id === "flash-x2") {
            const [da, db] = await Promise.all([gen(), gen()]);
            const ia = checkProgram(da.text, attached, structuralIssues(da.text));
            const ib = checkProgram(db.text, attached, structuralIssues(db.text));
            const aWins = ia.length <= ib.length;
            console.log(
              `[race] draft A: ${ia.length} issue(s), draft B: ${ib.length} issue(s) — winner ${aWins ? "A" : "B"}`,
            );
            text = aWins ? da.text : db.text;
            issues = aWins ? ia : ib;
          } else {
            const first = await gen();
            text = first.text;
            issues = checkProgram(text, attached, structuralIssues(text));
          }
          usedId = cand.id;
          usedProfile = cand.profile;
          lastError = null;
          break;
        } catch (e) {
          lastError = e;
          console.log(
            `[model] ${cand.id} failed before streaming, trying fallback: ${e instanceof Error ? e.message : String(e)}`,
          );
        }
      }
      if (lastError) throw lastError;
      console.log(
        `[model] generated with ${usedId} (${usedProfile}), ${issues.length} issue(s)`,
      );

      const firstIssues = [...issues];
      const repairModel = resolveLlm(usedId);
      for (let attempt = 1; attempt <= 2 && issues.length; attempt++) {
        console.log(`[check] ${issues.length} issue(s): ${issues.join(" | ")}`);
        const repaired = await generateText({
          model: repairModel.llm,
          instructions: instructionsFor(usedId, editTurn),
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
          ...sampling(usedId),
        });
        text = repaired.text;
        issues = checkProgram(text, attached, structuralIssues(text));
        console.log(
          `[check] after repair ${attempt}: ${issues.length} issue(s) remain`,
        );
      }
      // Last gate before render: repair the program against the same library
      // the renderer uses. If Autofix refuses it, show the existing fallback.
      let autofixed: AutofixResult | null = null;
      try {
        autofixed = await autofixGeneration({
          generation: text,
          messages: coreMessages,
          signal: request.signal,
        });
      } catch (e) {
        console.log(
          `[autofix] request failed \u2014 rendering unfixed: ${e instanceof Error ? e.message : String(e)}`,
        );
      }
      if (autofixed?.status === "fix_failed") return autofixFallback(autofixed);
      if (autofixed?.content) text = autofixed.content;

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
        prov && (prov.entries.length || corrections.length || insights.length || editInfo)
          ? {
              rows: prov.rows,
              entries: prov.entries,
              corrections,
              insights,
              edit: editInfo,
              model: usedProfile,
            }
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
          "X-OUI-Model": usedId,
          "X-OUI-Autofix": autofixed?.status ?? "skipped",
        },
      });
    } catch (e) {
      console.log(
        `[check] loop failed, falling back to streaming: ${e instanceof Error ? e.message : String(e)}`,
      );
    }
  }

  const result = streamText({
    model: primary.llm,
    instructions: instructionsFor(primary.id, false),
    messages: coreMessages,
    tools,
    stopWhen: isStepCount(5),
    ...sampling(primary.id),
    experimental_transform: smoothStream({ chunking: "line" }),
  });

  const uiStream = toUIMessageStream({
    stream: result.stream,
    // Pass the real error (for example a rejected key) to the client instead of the SDK's generic text.
    onError: friendlyError,
  });

  // Autofix cannot stream, so the program is held back until the model is done,
  // repaired once, and only then rendered. Tool chips still arrive live.
  return createUIMessageStreamResponse({
    stream: uiStream.pipeThrough(
      autofixTransform({ messages: coreMessages, signal: request.signal }),
    ),
    headers: {
      "Cache-Control": "no-cache, no-transform",
      "X-Accel-Buffering": "no",
      "X-OUI-Model": primary.id,
    },
  });
}
