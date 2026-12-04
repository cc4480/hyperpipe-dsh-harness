import { describeTool, executeCode, listCapabilities, searchTools } from "@/lib/super-anything";

export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q") ?? "";
    const tool = searchParams.get("describe");
    const limit = Number(searchParams.get("limit") ?? "24");

    if (tool) {
      return Response.json({ schema: await describeTool(tool) });
    }

    const [matches, capabilities] = await Promise.all([
      searchTools(q, Number.isFinite(limit) ? limit : 24),
      Promise.resolve(listCapabilities()),
    ]);

    return Response.json({
      query: q,
      matches,
      totals: capabilities.totals,
      apps: capabilities.apps,
    });
  } catch (err) {
    return Response.json(
      { error: err instanceof Error ? err.message : String(err) },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const { code, timeout_ms } = (await request.json()) as {
      code: string;
      timeout_ms?: number;
    };
    const started = Date.now();
    const result = await executeCode(code, timeout_ms);
    return Response.json({
      ok: true,
      durationMs: Date.now() - started,
      result,
    });
  } catch (err) {
    return Response.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : String(err),
      },
      { status: 400 },
    );
  }
}
