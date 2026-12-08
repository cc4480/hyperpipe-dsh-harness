/**
 * Phone-pairing API for the Anything app itself (Agent AQ stage 2,
 * Phase 2C — named addition; see lib/app-remote-access.ts and
 * scripts/app-gate.cjs).
 *
 * Every method is LOOPBACK-ONLY: pairing is minted from the owner's own
 * desktop session. The client address comes from `x-forwarded-for`, which
 * the standalone server sets from the socket (and the app gate overwrites
 * with the real LAN address for proxied requests), so a paired phone —
 * which reaches this route through the gate — cannot mint new links.
 */
import { NextRequest, NextResponse } from "next/server";
import os from "node:os";
import {
  listSessions,
  mintPairToken,
  revokeSession,
} from "@/lib/app-remote-access";

function isLoopback(request: NextRequest): boolean {
  const forwarded = request.headers.get("x-forwarded-for");
  const ip = (forwarded?.split(",")[0] ?? "").trim();
  return ip === "127.0.0.1" || ip === "::1" || ip === "::ffff:127.0.0.1";
}

/** This machine's non-internal IPv4 addresses (the gate listens on these). */
function externalIPv4Hosts(): string[] {
  const hosts: string[] = [];
  for (const entries of Object.values(os.networkInterfaces())) {
    for (const entry of entries ?? []) {
      if (entry.family === "IPv4" && !entry.internal) hosts.push(entry.address);
    }
  }
  return hosts;
}

function forbidden(): NextResponse {
  return NextResponse.json(
    { error: "Pairing is only available from the app on this computer." },
    { status: 403 },
  );
}

/** POST { host } → a one-use pairing link for the app gate at that LAN address. */
export async function POST(request: NextRequest): Promise<NextResponse> {
  if (!isLoopback(request)) return forbidden();
  let host: unknown;
  try {
    host = (await request.json())?.host;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
  if (typeof host !== "string" || !externalIPv4Hosts().includes(host)) {
    return NextResponse.json(
      { error: "Unknown network address for this computer." },
      { status: 400 },
    );
  }
  const { token, expiresAt } = await mintPairToken();
  const port = process.env.PORT ?? "3456";
  return NextResponse.json({
    url: `http://${host}:${port}/pair/${token}`,
    expiresAt,
  });
}

/** GET → the live paired sessions (metadata only). */
export async function GET(request: NextRequest): Promise<NextResponse> {
  if (!isLoopback(request)) return forbidden();
  return NextResponse.json({ sessions: await listSessions() });
}

/** DELETE ?id=<session hash> → revoke that paired session. */
export async function DELETE(request: NextRequest): Promise<NextResponse> {
  if (!isLoopback(request)) return forbidden();
  const id = request.nextUrl.searchParams.get("id");
  if (id === null || !(await revokeSession(id))) {
    return NextResponse.json({ error: "Unknown session." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
