import { NextResponse } from "next/server";
import type { TokenRunRecord } from "@/lib/tokenRuns";
import { appendTokenRun, clearTokenRuns, listTokenRuns } from "@/lib/tokenRunsStore";
import { isAuthorizedApiRequest, unauthorizedApiResponse } from "@/lib/app-remote-access";

// Token Lab run history. GET lists recorded turns, POST appends one settled
// turn, DELETE clears history. Appends are fire-and-forget from the client:
// a failure here must never break chat, so POST validates loosely and the
// client swallows errors.

export const dynamic = "force-dynamic";

function numOrNull(v: unknown): number | null {
  return typeof v === "number" && Number.isFinite(v) ? v : null;
}

function sanitize(raw: unknown): TokenRunRecord | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.timestamp !== "string" || !r.timestamp) return null;
  if (typeof r.elapsed_ms !== "number" || !Number.isFinite(r.elapsed_ms)) return null;
  const usageComplete = r.usageComplete === true;
  return {
    timestamp: r.timestamp,
    model: typeof r.model === "string" ? r.model : null,
    provider: typeof r.provider === "string" ? r.provider : null,
    // Token counts are only meaningful when every call reported usage.
    input: usageComplete ? numOrNull(r.input) : null,
    output: usageComplete ? numOrNull(r.output) : null,
    total: usageComplete ? numOrNull(r.total) : null,
    usageComplete,
    ttft_ms: numOrNull(r.ttft_ms),
    prefill_tps: numOrNull(r.prefill_tps),
    decode_tps: numOrNull(r.decode_tps),
    elapsed_ms: r.elapsed_ms,
    calls: typeof r.calls === "number" && Number.isFinite(r.calls) ? r.calls : 0,
    bench: r.bench === true ? true : undefined,
    promptId: typeof r.promptId === "string" ? r.promptId : undefined,
  };
}

export async function GET(request: Request) {
  // AUDIT N2: paired app session (or loopback) required in-handler.
  if (!isAuthorizedApiRequest(request)) return unauthorizedApiResponse();
  const runs = await listTokenRuns();
  return NextResponse.json({ runs });
}

export async function POST(req: Request) {
  if (!isAuthorizedApiRequest(req)) return unauthorizedApiResponse();
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid json" }, { status: 400 });
  }
  const record = sanitize(body);
  if (!record) {
    return NextResponse.json({ ok: false, error: "invalid record" }, { status: 400 });
  }
  const runs = await appendTokenRun(record);
  return NextResponse.json({ ok: true, count: runs.length });
}

export async function DELETE(request: Request) {
  if (!isAuthorizedApiRequest(request)) return unauthorizedApiResponse();
  await clearTokenRuns();
  return NextResponse.json({ ok: true });
}
