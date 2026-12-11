/**
 * Dev-only probe for one Autofix request: POST { generation, messages? }.
 * Handy for checking the wiring and the key without running a model.
 */
import { dev } from "$app/environment";
import { error, json } from "@sveltejs/kit";
import { autofixGeneration } from "$lib/server/autofix";
import type { RequestHandler } from "./$types";

export const POST: RequestHandler = async ({ request }) => {
  if (!dev) throw error(404, "Not found");

  const body = (await request.json().catch(() => null)) as {
    generation?: unknown;
    messages?: unknown;
  } | null;
  if (!body || typeof body.generation !== "string" || !body.generation.trim()) {
    throw error(400, "generation (OpenUI Lang text) is required");
  }

  const messages = Array.isArray(body.messages)
    ? (body.messages as { role: string; content: unknown }[])
    : [];

  const result = await autofixGeneration({
    generation: body.generation,
    messages,
    signal: request.signal,
  });
  return json(result);
};
