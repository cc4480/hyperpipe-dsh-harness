import { getAutonomySnapshot, updateAutonomyAction } from "@/lib/super-anything";

export const runtime = "nodejs";

export async function GET() {
  try {
    return Response.json({ snapshot: await getAutonomySnapshot() });
  } catch (err) {
    return Response.json(
      { error: err instanceof Error ? err.message : String(err) },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      type: "set_mode" | "add_goal" | "tick" | "start_loop" | "stop_loop";
      mode?: "observe" | "armed";
      text?: string;
      title?: string;
    };
    const outcome = await updateAutonomyAction(body);
    return Response.json(outcome);
  } catch (err) {
    return Response.json(
      { error: err instanceof Error ? err.message : String(err) },
      { status: 400 },
    );
  }
}
