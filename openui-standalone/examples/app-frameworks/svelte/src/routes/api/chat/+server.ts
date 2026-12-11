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
import { checkProgram, explainProgram, insightsFromData, extractAttachedData, componentDiff, normalizeProgramText } from "$lib/server/check";
import { autofixGeneration, autofixTransform, type AutofixResult } from "$lib/server/autofix";
import { compatConfig, zenBaseURL } from "$lib/server/lanes";
import { harnessTokenGate } from "$lib/server/laneAuth";
import {
  HARNESS_ADDENDUM,
  ensureOpenUiWorkspace,
  harnessSessionId,
  runHarnessTurn,
} from "$lib/server/harness";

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
    const result = parser.parse(normalizeProgramText(text));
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
  baseURL: zenBaseURL(),
});
const ZEN_MODELS: Record<string, string> = {
  "zen-pickle": "big-pickle",
  "zen-deepseek": "deepseek-v4.1-flash-free",
  "zen-mimo": "mimo-v2.6-flash-free",
  "zen-iceman": "iceman-free",
  "zen-flint": "flint-v1.1-free",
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

// Generic OpenAI-compatible lane (owner's own endpoint; unconfigured = null).
const compatCfg = compatConfig();
const compat = compatCfg ? createOpenAI({ apiKey: compatCfg.apiKey, baseURL: compatCfg.baseURL }) : null;

// Model-agnostic default: the hosted Thesys lane only when its key is
// seated; otherwise the owner's compatible endpoint, otherwise the free
// opencode lane. The client picker may still send "flash" — POST below
// reroutes it through the same rule so a keyless box never dead-ends.
function effectiveDefault(): string {
  if (env.THESYS_API_KEY) return DEFAULT_MODEL;
  if (compat) return "compat";
  return "zen-deepseek";
}

function resolveLlm(id: string): ResolvedModel {
  const info = modelInfo(id);
  const zenId = ZEN_MODELS[info.id];
  if (info.id === "compat" && compat && compatCfg) {
    return { id: info.id, llm: compat.chat(compatCfg.model), profile: info.profile };
  }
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
  const fallbackId = effectiveDefault();
  const fallbackInfo = modelInfo(fallbackId);
  if (fallbackId === "compat" && compat && compatCfg) {
    return { id: fallbackId, llm: compat.chat(compatCfg.model), profile: fallbackInfo.profile };
  }
  if (fallbackId === DEFAULT_MODEL) {
    return { id: fallbackId, llm: openai.chat("google/gemini-3.6-flash-free"), profile: fallbackInfo.profile };
  }
  return { id: fallbackId, llm: zen.chat(ZEN_MODELS[fallbackId] ?? "deepseek-v4.1-flash-free"), profile: fallbackInfo.profile };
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

// ---- Harness lane (model "harness") -------------------------------------
// One hyperpipe-dsh SDK session per conversation thread (session id = hash
// of the first user message, same scheme as the Studio bridge). The turn
// input is only the latest user text — the session already holds the
// thread's history. The program is buffered, checked/repaired exactly like
// the AI-SDK data-chat path, then streamed in the same UI-message shape
// (text-start / text-delta / text-end + data-provenance) so the renderer,
// checker, diff and export paths see a normal assistant message. The
// checker/repair/autofix gates run after the turn because the harness has
// no token deltas to stream progressively — the LoadingIndicator shows
// while the (possibly minutes-long) tool turn runs.
function userTextOf(m: { parts?: { type?: string; text?: string }[] }): string {
  return (m.parts ?? [])
    .filter((p) => p.type === "text")
    .map((p) => p.text ?? "")
    .join("\n");
}

async function harnessTurn({
  request,
  messages,
  verify,
}: {
  request: Request;
  messages: { role: string; parts?: { type?: string; text?: string }[] }[];
  verify: unknown;
}) {
  const firstUser = messages.find((m) => m.role === "user");
  const lastUser = [...messages].reverse().find((m) => m.role === "user");
  const firstUserText = firstUser ? userTextOf(firstUser) : "openui";
  const lastUserText = lastUser ? userTextOf(lastUser) : "";
  const sessionId = harnessSessionId(firstUserText);
  const attached = extractAttachedData(messages);

  let prevProgram = "";
  for (const m of messages) {
    if (m.role !== "assistant") continue;
    const t = userTextOf(m);
    if (t.includes("root")) prevProgram = t;
  }
  const editTurn =
    prevProgram !== "" &&
    !lastUserText.includes("```") &&
    !lastUserText.includes("[Attached data:");
  if (editTurn) console.log("[harness] surgical edit turn detected");

  const workspacePrompt =
    systemPrompt +
    "\n\n" +
    profileGuidance("rich") +
    (editTurn
      ? "\n\nEDIT MODE: The user is asking for a change to the dashboard you just built (it is in the conversation above). Re-emit the COMPLETE program with ONLY the requested change applied. Every other component, value, label, and ordering must stay exactly as it was — do not redesign, do not recompute figures that were already correct, do not add or remove anything the user did not ask about."
      : "") +
    "\n\n" +
    HARNESS_ADDENDUM;

  try {
    await ensureOpenUiWorkspace(workspacePrompt);
    console.log(`[harness] session ${sessionId} (${editTurn ? "edit" : "new"})`);
    let text = "";
    await runHarnessTurn({
      sessionId,
      text: lastUserText,
      onAssistantText: (t) => {
        text += t;
      },
    });
    if (!text.trim()) {
      throw new Error("The harness session returned no program text.");
    }
    // Models write JS-style `const x = ...` declarations; the OpenLang
    // parser only recognizes bare assignments, so normalize before any
    // check, repair, autofix, or render step sees the program.
    text = normalizeProgramText(text);

    let issues: string[] = [];
    let firstIssues: string[] = [];
    if (attached !== null && verify !== false) {
      issues = checkProgram(text, attached, structuralIssues(text));
      firstIssues = [...issues];
      console.log(`[harness] check: ${issues.length} issue(s)`);
      if (issues.length) {
        console.log(`[harness] ${issues.length} issue(s): ${issues.join(" | ")}`);
        let repaired = "";
        await runHarnessTurn({
          sessionId,
          text:
            "The program you just produced has errors. Fix ONLY these, keep everything else exactly as it is, and output the complete corrected program:\n" +
            issues.map((i) => `- ${i}`).join("\n"),
          onAssistantText: (t) => {
            repaired += t;
          },
        });
        if (repaired.trim()) {
          text = normalizeProgramText(repaired);
          issues = checkProgram(text, attached, structuralIssues(text));
          console.log(`[harness] after repair: ${issues.length} issue(s) remain`);
        }
      }
    }

    // Last gate before render: the same Autofix repair the other lanes get.
    let autofixed: AutofixResult | null = null;
    try {
      // harnessTurn receives loosely-typed JSON messages; the converter wants
      // UIMessage[] — the shape is validated by the SDK at runtime.
      const coreMessages = await convertToModelMessages(messages as unknown as import("ai").UIMessage[]);
      autofixed = await autofixGeneration({
        generation: text,
        messages: coreMessages,
        signal: request.signal,
      });
    } catch (e) {
      console.log(
        `[harness] autofix request failed — rendering unfixed: ${e instanceof Error ? e.message : String(e)}`,
      );
    }
    if (autofixed?.status === "fix_failed") return autofixFallback(autofixed);
    if (autofixed?.content) text = autofixed.content;

    const corrections = firstIssues.filter((i) => !issues.includes(i));
    const prov = attached !== null ? explainProgram(text, attached) : null;
    const insights = attached !== null ? insightsFromData(attached) : [];
    const editInfo = editTurn ? componentDiff(prevProgram, text) : null;
    const provData =
      prov && (prov.entries.length || corrections.length || insights.length || editInfo)
        ? {
            rows: prov.rows,
            entries: prov.entries,
            corrections,
            insights,
            edit: editInfo,
            model: "rich",
          }
        : null;
    if (provData) {
      console.log(
        `[harness] ${provData.entries.length} figure(s) traced, ${corrections.length} correction(s)`,
      );
    }

    const stream = createUIMessageStream({
      execute: async ({ writer }) => {
        const id = "harness-0";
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
        "X-OUI-Model": "harness",
        "X-OUI-Autofix": autofixed?.status ?? "skipped",
      },
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    console.log(`[harness] turn failed: ${msg}`);
    const stream = createUIMessageStream({
      execute: ({ writer }) => {
        writer.write({
          type: "error",
          errorText: "Harness lane failed: " + msg,
        });
      },
    });
    return createUIMessageStreamResponse({
      stream,
      headers: { "Cache-Control": "no-cache, no-transform", "X-OUI-Model": "harness" },
    });
  }
}

// Inbound bearer (audit H2, mirrors opencode-shim M3): when OPENUI_LANE_TOKEN
// is seated in the server environment, harness-lane POSTs must carry
// `Authorization: Bearer <token>`. Until then the lane stays fail-open and
// the gap is logged once at startup.
if (!env.OPENUI_LANE_TOKEN) {
  console.warn(
    "[harness] OPENUI_LANE_TOKEN is not set — harness lane bearer auth is fail-open. Set OPENUI_LANE_TOKEN in the server environment to enforce it.",
  );
}

export async function POST({ request }: { request: Request }) {
  const { messages, model, verify } = await request.json();
  let requested = typeof model === "string" && model ? model : effectiveDefault();
  // The picker's stock default is the hosted lane; on a keyless box reroute
  // it to the effective default instead of failing on an unconfigured lane.
  if (requested === DEFAULT_MODEL && !env.THESYS_API_KEY) requested = effectiveDefault();
  // Harness lane: real hyperpipe-dsh SDK sessions (profile "codemode") —
  // the agent sees only the gateway's search + execute. Bypasses the
  // AI-SDK model resolution entirely.
  // Default-deny gate (audit H2, 2026-12-11): this lane spawns agent
  // sessions with the box's credentials, so it is OFF unless the operator
  // explicitly sets OPENUI_ENABLE_HARNESS=1 in the server environment.
  if (requested === "harness") {
    if (env.OPENUI_ENABLE_HARNESS !== "1") {
      return new Response(
        JSON.stringify({
          error:
            "The harness lane is disabled on this server. Set OPENUI_ENABLE_HARNESS=1 in the server environment to enable it.",
        }),
        { status: 403, headers: { "content-type": "application/json" } },
      );
    }
    // Shared-token gate (audit H2): enforced only when OPENUI_LANE_TOKEN is
    // seated; unset = fail-open (the gap is warned once at startup above).
    const gate = harnessTokenGate(request.headers.get("authorization"), env.OPENUI_LANE_TOKEN);
    if (!gate.ok) return gate.response;
    return harnessTurn({ request, messages, verify });
  }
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
