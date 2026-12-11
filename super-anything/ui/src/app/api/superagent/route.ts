import {
  SuperagentBridgeError,
  redactSuperagentText,
  sanitizeSuperagentError,
  superagentCall,
  superagentStatus,
  superagentTools,
  superagentWork,
  type SuperagentTool,
} from "@/lib/super-anything";
import { isAuthorizedApiRequest, unauthorizedApiResponse } from "@/lib/app-remote-access";

export const runtime = "nodejs";

const ACTIONS = ["dispatch", "pause", "resume", "set_eval_mode", "call"] as const;
type Action = (typeof ACTIONS)[number];

/** Every field each action may carry; anything else is refused. */
const ALLOWED_FIELDS: Record<Action, readonly string[]> = {
  dispatch: ["action", "text", "title"],
  pause: ["action"],
  resume: ["action"],
  set_eval_mode: ["action", "mode"],
  call: ["action", "tool", "args"],
};

const EVAL_MODES = ["off", "observe", "auto"] as const;
type EvalMode = (typeof EVAL_MODES)[number];

const MAX_DISPATCH_TEXT = 100_000;
const MAX_DISPATCH_TITLE = 200;
const MAX_TOOL_NAME = 200;
const MAX_ARGS_LENGTH = 200_000;

function json(data: unknown, status = 200) {
  return Response.json(data, {
    status,
    headers: { "cache-control": "no-store" },
  });
}

function error(message: string, status = 400) {
  return json({ ok: false, error: message }, status);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

/** A bridge failure is a client error only when the bridge itself rejected the request. */
function bridgeError(err: unknown) {
  const status =
    err instanceof SuperagentBridgeError && err.status && err.status >= 400 && err.status < 500
      ? 400
      : 502;
  return error(sanitizeSuperagentError(err), status);
}

/** Drops nothing but redacts absolute filesystem paths from strings before they reach the browser. */
function sanitize(value: unknown, depth = 0): unknown {
  if (depth > 8) return "[truncated]";
  if (typeof value === "string") return redactSuperagentText(value);
  if (value === null || typeof value === "number" || typeof value === "boolean") return value;
  if (Array.isArray(value)) return value.slice(0, 200).map((item) => sanitize(item, depth + 1));
  if (isRecord(value)) {
    const out: Record<string, unknown> = {};
    for (const [key, item] of Object.entries(value)) out[key] = sanitize(item, depth + 1);
    return out;
  }
  return null;
}

type Guarded<T> = { ok: true; data: T } | { ok: false; error: string };

async function guard<T>(run: () => Promise<T>): Promise<Guarded<T>> {
  try {
    return { ok: true, data: await run() };
  } catch (err) {
    return { ok: false, error: sanitizeSuperagentError(err) };
  }
}

function unwrap<T>(result: Guarded<T>): T | { error: string } {
  return result.ok ? result.data : { error: result.error };
}

export async function GET(request: Request) {
  // AUDIT N2: paired app session (or loopback) required in-handler.
  if (!isAuthorizedApiRequest(request)) return unauthorizedApiResponse();
  const [status, agents, tickets, tools] = await Promise.all([
    guard(() => superagentStatus()),
    // The agent roles and model bindings the orchestrator reports.
    guard(async () => sanitize(await superagentCall("orchestrator_read", { resource: "models" }))),
    guard(async () => sanitize(await superagentCall("orchestrator_read", { resource: "tickets", limit: 20 }))),
    guard(async () => sanitize(await superagentTools())),
  ]);

  return json({
    ok: status.ok || agents.ok || tickets.ok || tools.ok,
    status: sanitize(unwrap(status)),
    agents: unwrap(agents),
    tickets: unwrap(tickets),
    tools: unwrap(tools),
  });
}

export async function POST(request: Request) {
  if (!isAuthorizedApiRequest(request)) return unauthorizedApiResponse();
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return error("invalid JSON body");
  }
  if (!isRecord(raw)) return error("body must be a JSON object");

  const action = raw.action;
  if (typeof action !== "string" || !(ACTIONS as readonly string[]).includes(action)) {
    return error(`action must be one of: ${ACTIONS.join(", ")}`);
  }
  const kind = action as Action;

  const unknownField = Object.keys(raw).find((key) => !ALLOWED_FIELDS[kind].includes(key));
  if (unknownField) {
    return error(`unknown field "${unknownField}" for action "${kind}"`);
  }

  try {
    if (kind === "dispatch") {
      if (typeof raw.text !== "string" || raw.text.trim().length === 0) {
        return error("text must be a non-empty string for dispatch");
      }
      const text = raw.text.trim();
      if (text.length > MAX_DISPATCH_TEXT) {
        return error(`text must be at most ${MAX_DISPATCH_TEXT} characters`);
      }
      let title: string | undefined;
      if (raw.title !== undefined) {
        if (typeof raw.title !== "string") return error("title must be a string");
        const trimmed = raw.title.trim();
        if (trimmed.length > MAX_DISPATCH_TITLE) {
          return error(`title must be at most ${MAX_DISPATCH_TITLE} characters`);
        }
        if (trimmed) title = trimmed;
      }
      const result = await superagentWork({ text, ...(title ? { title } : {}) });
      return json({ ok: true, action: kind, result });
    }

    if (kind === "pause" || kind === "resume") {
      // The pause block ignores the revision it is saved with.
      const result = await superagentCall("orchestrator_settings_save", {
        block: "pause",
        value: { paused: kind === "pause" },
        revision: 0,
      });
      return json({ ok: true, action: kind, result });
    }

    if (kind === "set_eval_mode") {
      let mode: EvalMode;
      const requested = raw.mode;
      if (typeof requested === "boolean") {
        mode = requested ? "auto" : "off";
      } else if (
        typeof requested === "string" &&
        (EVAL_MODES as readonly string[]).includes(requested.trim().toLowerCase())
      ) {
        mode = requested.trim().toLowerCase() as EvalMode;
      } else {
        return error(`mode must be a boolean or one of: ${EVAL_MODES.join(", ")}`);
      }
      // Saving the eval block takes the whole block, so read its current value and revision first.
      const status = await superagentStatus();
      if (!status.eval) {
        return error("The Superagent bridge did not report the eval settings block", 502);
      }
      const result = await superagentCall("orchestrator_settings_save", {
        block: "eval",
        value: { ...status.eval.value, mode },
        revision: status.eval.revision,
      });
      return json({ ok: true, action: kind, mode, result });
    }

    // kind === "call"
    if (typeof raw.tool !== "string" || raw.tool.trim().length === 0) {
      return error("tool must be a non-empty string");
    }
    const tool = raw.tool.trim();
    if (tool.length > MAX_TOOL_NAME) {
      return error(`tool must be at most ${MAX_TOOL_NAME} characters`);
    }
    const args = raw.args === undefined ? {} : raw.args;
    if (!isRecord(args)) return error("args must be a JSON object");
    let serialized: string;
    try {
      serialized = JSON.stringify(args);
    } catch {
      return error("args must be JSON-serializable");
    }
    if (serialized.length > MAX_ARGS_LENGTH) {
      return error(`args must be at most ${MAX_ARGS_LENGTH} characters`);
    }

    let tools: SuperagentTool[];
    try {
      tools = await superagentTools();
    } catch (err) {
      return bridgeError(err);
    }
    if (!tools.some((entry) => entry.name === tool)) {
      return error(`tool "${tool}" is not offered by the Superagent bridge`);
    }

    const result = await superagentCall(tool, args);
    return json({ ok: true, action: kind, tool, result });
  } catch (err) {
    return bridgeError(err);
  }
}
