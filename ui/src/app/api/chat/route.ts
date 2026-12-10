import { createSuperAnythingGraph, hasLlmConfig } from "@/agent";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!hasLlmConfig()) {
    return Response.json(
      {
        error:
          "OPENAI_API_KEY is not set. Add OPENAI_API_KEY (and optional OPENAI_BASE_URL / OPENAI_MODEL) to ui/.env.local and restart the server.",
      },
      { status: 503 },
    );
  }

  let messages: { type: string; content: string }[];
  try {
    ({ messages } = (await request.json()) as {
      messages: { type: string; content: string }[];
    });
  } catch {
    return Response.json({ error: "invalid JSON body" }, { status: 400 });
  }

  let stream: Awaited<ReturnType<ReturnType<typeof createSuperAnythingGraph>['stream']>>;
  try {
    const graph = createSuperAnythingGraph();
    stream = await graph.stream(
      { messages },
      { streamMode: "messages", encoding: "text/event-stream", signal: request.signal },
    );
  } catch (cause) {
    const reason = cause instanceof Error ? cause.message : String(cause);
    console.error("[api/chat] graph.stream failed:", cause);
    return Response.json(
      { error: `chat stream failed: ${reason}` },
      { status: 502, headers: { "Cache-Control": "no-store" } },
    );
  }

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
    },
  });
}
