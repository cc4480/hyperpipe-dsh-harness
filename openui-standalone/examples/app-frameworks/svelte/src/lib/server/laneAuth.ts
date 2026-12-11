import { createHash, timingSafeEqual } from "node:crypto";

/**
 * True when an Authorization header carries `Bearer <expected>` (audit H2,
 * mirrors opencode-shim M3). Constant-time compare over sha256 digests, so
 * neither token length nor content leaks through timing. An empty expected
 * means enforcement is unconfigured; the caller decides the fail-open
 * policy, never this helper.
 */
export function bearerAuthorized(
  header: string | null | undefined,
  expected: string,
): boolean {
  if (!expected || typeof header !== "string") return false;
  const m = /^Bearer\s+(.+)$/i.exec(header.trim());
  if (!m) return false;
  const a = createHash("sha256").update(m[1]!).digest();
  const b = createHash("sha256").update(expected).digest();
  return timingSafeEqual(a, b);
}

export type LaneTokenDecision = { ok: true } | { ok: false; response: Response };

/**
 * Harness-lane shared-token gate (audit H2). When OPENUI_LANE_TOKEN is
 * seated in the server environment, a harness POST must carry a matching
 * `Authorization: Bearer <token>`. When it is unset the gate fails open;
 * the route logs that gap once at startup (mirrors shim M3).
 */
export function harnessTokenGate(
  header: string | null | undefined,
  token: string | undefined,
): LaneTokenDecision {
  if (!token) return { ok: true };
  if (bearerAuthorized(header, token)) return { ok: true };
  return {
    ok: false,
    response: new Response(
      JSON.stringify({
        error:
          "The harness lane requires a matching Authorization: Bearer token (OPENUI_LANE_TOKEN) on this server.",
      }),
      { status: 401, headers: { "content-type": "application/json" } },
    ),
  };
}
