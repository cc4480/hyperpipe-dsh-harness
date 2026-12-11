import { getAutonomySnapshot, updateAutonomyAction } from "@/lib/super-anything";
import { isAuthorizedApiRequest, unauthorizedApiResponse } from "@/lib/app-remote-access";

export const runtime = "nodejs";

const ACTION_TYPES = ["set_mode", "add_goal", "tick", "start_loop", "stop_loop"] as const;
type ActionType = (typeof ACTION_TYPES)[number];

const ALLOWED_FIELDS: Record<ActionType, readonly string[]> = {
  set_mode: ["type", "mode"],
  add_goal: ["type", "text", "title"],
  tick: ["type"],
  start_loop: ["type"],
  stop_loop: ["type"],
};

const MAX_GOAL_TEXT = 10_000;
const MAX_GOAL_TITLE = 200;

function json(data: unknown, status = 200) {
  return Response.json(data, {
    status,
    headers: { "cache-control": "no-store" },
  });
}

function error(message: string, status = 400) {
  return json({ error: message }, status);
}

export async function GET(request: Request) {
  // AUDIT N2: paired app session (or loopback) required in-handler.
  if (!isAuthorizedApiRequest(request)) return unauthorizedApiResponse();
  try {
    return json({ snapshot: await getAutonomySnapshot() });
  } catch (err) {
    return error(err instanceof Error ? err.message : String(err), 500);
  }
}

export async function POST(request: Request) {
  if (!isAuthorizedApiRequest(request)) return unauthorizedApiResponse();
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return error("invalid JSON body");
  }

  if (raw === null || typeof raw !== "object" || Array.isArray(raw)) {
    return error("body must be a JSON object");
  }
  const body = raw as Record<string, unknown>;

  const type = body.type;
  if (typeof type !== "string" || !(ACTION_TYPES as readonly string[]).includes(type)) {
    return error(`type must be one of: ${ACTION_TYPES.join(", ")}`);
  }
  const actionType = type as ActionType;

  const unknownField = Object.keys(body).find(
    (key) => !ALLOWED_FIELDS[actionType].includes(key),
  );
  if (unknownField) {
    return error(`unknown field "${unknownField}" for type "${actionType}"`);
  }

  const action: {
    type: ActionType;
    mode?: "observe" | "armed";
    text?: string;
    title?: string;
  } = { type: actionType };

  if (actionType === "set_mode") {
    if (body.mode !== "observe" && body.mode !== "armed") {
      return error('mode must be "observe" or "armed" for set_mode');
    }
    action.mode = body.mode;
  } else if (actionType === "add_goal") {
    if (typeof body.text !== "string" || body.text.trim().length === 0) {
      return error("text must be a non-empty string for add_goal");
    }
    const text = body.text.trim();
    if (text.length > MAX_GOAL_TEXT) {
      return error(`text must be at most ${MAX_GOAL_TEXT} characters`);
    }
    action.text = text;

    if (body.title !== undefined) {
      if (typeof body.title !== "string") {
        return error("title must be a string");
      }
      const title = body.title.trim();
      if (title.length > MAX_GOAL_TITLE) {
        return error(`title must be at most ${MAX_GOAL_TITLE} characters`);
      }
      if (title) action.title = title;
    }
  }

  try {
    return json(await updateAutonomyAction(action));
  } catch (err) {
    return error(err instanceof Error ? err.message : String(err), 500);
  }
}
