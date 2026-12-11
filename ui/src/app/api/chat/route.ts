import { createSuperAnythingGraph, hasLlmConfig, type ChatTurnContext } from "@/agent";
import { getLlmConfig } from "@/lib/llm-config";
import { withWorkspaces } from "@/lib/workspaceStore";
import { workspaceForThread } from "@/lib/workspaces";
import { isAuthorizedApiRequest, unauthorizedApiResponse } from "@/lib/app-remote-access";

/** The thread's workspace folder and own session, when the request names a known thread. */
async function turnContext(threadId: unknown): Promise<ChatTurnContext> {
  if (typeof threadId !== "string" || !threadId) return {};
  return withWorkspaces((data) => {
    const thread = data.threads.find((t) => t.id === threadId);
    if (!thread) return {};
    const ws = workspaceForThread(data, thread);
    return {
      sessionId: thread.sessionId,
      ...(ws ? { workspace: { title: ws.title, path: ws.path } } : {}),
    };
  });
}

export const runtime = "nodejs";

export async function POST(request: Request) {
  // AUDIT N2: paired app session (or loopback) required in-handler.
  if (!isAuthorizedApiRequest(request)) return unauthorizedApiResponse();
  if (!hasLlmConfig()) {
    const cfg = getLlmConfig();
    const names = cfg.keyNames?.length ? cfg.keyNames.join(" or ") : "OPENAI_API_KEY";
    return Response.json(
      {
        error: `No API key for ${cfg.providerName} (${cfg.model}). Add ${names} to ui/.env.local or the dsh credential store, or pick another model.`,
      },
      { status: 503 },
    );
  }

  let messages: { type: string; content: string }[];
  let threadId: unknown;
  try {
    ({ messages, threadId } = (await request.json()) as {
      messages: { type: string; content: string }[];
      threadId?: unknown;
    });
  } catch {
    return Response.json({ error: "invalid JSON body" }, { status: 400 });
  }

  let stream: Awaited<ReturnType<ReturnType<typeof createSuperAnythingGraph>['stream']>>;
  try {
    const graph = createSuperAnythingGraph(await turnContext(threadId));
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
