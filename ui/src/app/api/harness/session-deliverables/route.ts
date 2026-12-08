import { harnessRpc } from "@/lib/harnessRpc";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/harness/session-deliverables?sessionId=<id> — the session's
 * durable event log for the Artifacts tab (Agent AR, Phase 4). Pages
 * the gateway's `session/page` remote (the same source the Trajectory
 * host reads) until the log is complete, and returns the raw events;
 * the tab runs the cloned ui-deliverables turn definition over them
 * client-side, exactly as the real client does.
 */
type PageResult = {
  records?: { type: string; event?: unknown }[];
  hasMore?: boolean;
};

const MAX_PAGES = 80;

export async function GET(req: Request) {
  const sessionId = new URL(req.url).searchParams.get("sessionId");
  if (!sessionId) {
    return Response.json(
      { ok: false, error: { code: "studio/no-session", message: "sessionId is required" } },
      { status: 400 },
    );
  }
  const events: unknown[] = [];
  let beforeSeq: number | undefined;
  for (let page = 0; page < MAX_PAGES; page += 1) {
    const result = await harnessRpc<PageResult>("session/page", {
      request: {
        address: { kind: "session", sessionId },
        maxMessages: 30,
        ...(beforeSeq === undefined ? {} : { beforeSeq }),
      },
    });
    if (!result.ok) {
      return Response.json(
        { ok: false, error: result.error },
        { status: 502 },
      );
    }
    const pageEvents = (result.value.records ?? [])
      .filter((record) => record.type === "event" && record.event !== undefined)
      .map((record) => record.event) as { seq?: number }[];
    if (pageEvents.length === 0) break;
    // session/page returns newest-first pages; prepend older pages.
    events.unshift(...pageEvents);
    if (!result.value.hasMore) break;
    const firstSeq = pageEvents[0]?.seq;
    if (firstSeq === undefined || firstSeq === beforeSeq) break;
    beforeSeq = firstSeq;
  }
  events.sort((a, b) => ((a as { seq?: number }).seq ?? 0) - ((b as { seq?: number }).seq ?? 0));
  return Response.json({ ok: true, sessionId, events });
}
