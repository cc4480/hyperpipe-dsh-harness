"use client";
/**
 * NAMED ADDITION (Agent AQ stage 2, Phase 2C — not part of the alpha.4
 * clone): pair a phone with the ANYTHING APP itself.
 *
 * The cloned section above was built to sign a device into the DeepSeek
 * Harness gateway, because the original was built when the harness was the
 * whole product. The owner wants the phone to land on the Anything app (this app).
 * This card mints a one-use pairing link (POST /api/remote-access, loopback
 * only); the app gate (scripts/app-gate.cjs) redeems it at the LAN address
 * for a one-year app session cookie and proxies the app to paired devices —
 * unauthenticated LAN requests are refused by the gate.
 *
 * Rendered through the clone's own 'settings.remoteConnection.extensions'
 * slot and styled with the clone's card CSS, so it sits natively in the
 * section without any clone file being touched.
 */
import { useCallback, useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Button } from "@deepseek-ai/dsh-client-ui-primitives/client";
import card from "../remote-connection/src/client/RemoteConnectionSection.module.css";
import { useRemoteConnectionHost } from "./state";
import { isEngineAddress } from "./seam";

interface SessionRow {
  id: string;
  createdAt: number;
  expiresAt: number;
}

interface MintedLink {
  url: string;
  expiresAt: number;
}

function formatDate(ms: number): string {
  return new Date(ms).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function AppPhoneAccessCard() {
  const { face } = useRemoteConnectionHost();
  const useRemoteConnection = face.useRemoteConnection as (
    selector: (state: { deployment: { url: string } | null }) => unknown,
  ) => unknown;
  const deploymentUrl = useRemoteConnection(
    (state) => state.deployment?.url ?? null,
  ) as string | null;
  const host = (() => {
    // An engine (gateway listen) address is no deployment yet: the card waits
    // for a real configured address instead of minting against loopback,
    // which the app gate would refuse anyway.
    if (deploymentUrl === null || isEngineAddress(deploymentUrl)) return null;
    try {
      return new URL(deploymentUrl).hostname;
    } catch {
      return null;
    }
  })();

  const [link, setLink] = useState<MintedLink | null>(null);
  const [minting, setMinting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sessions, setSessions] = useState<SessionRow[] | null>(null);

  const loadSessions = useCallback(async (): Promise<void> => {
    try {
      const response = await fetch("/api/remote-access", { method: "GET" });
      if (!response.ok) {
        setSessions([]);
        return;
      }
      const data = (await response.json()) as { sessions: SessionRow[] };
      setSessions(data.sessions);
    } catch {
      setSessions([]);
    }
  }, []);

  useEffect(() => {
    void loadSessions();
  }, [loadSessions]);

  const mint = useCallback(async (): Promise<void> => {
    if (host === null) return;
    setMinting(true);
    setError(null);
    try {
      const response = await fetch("/api/remote-access", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ host }),
      });
      if (!response.ok) throw new Error(`mint failed: ${response.status}`);
      const data = (await response.json()) as MintedLink;
      setLink(data);
    } catch {
      setError("Could not create a phone link. Try again.");
    } finally {
      setMinting(false);
    }
  }, [host]);

  const revoke = useCallback(
    async (id: string): Promise<void> => {
      try {
        await fetch(`/api/remote-access?id=${encodeURIComponent(id)}`, {
          method: "DELETE",
        });
      } finally {
        void loadSessions();
      }
    },
    [loadSessions],
  );

  return (
    <section className={card.card} aria-label="Anything on your phone">
      <header className={card.cardHeader}>
        <h3 className={card.methodTitle}>Anything on your phone</h3>
      </header>
      <p className={card.description}>
        Added for Anything: the section above signs a device into the DeepSeek
        Harness. This card pairs a phone or tablet with the Anything app
        itself. Create a link, scan it with the phone, and that device opens
        Anything — and stays signed in for a year. The link works once and
        expires in 10 minutes; unpaired devices on the network are refused.
      </p>
      {host === null && (
        <p className={card.error} role="alert">
          Waiting for the deployment address before a phone link can be made.
        </p>
      )}
      {error !== null && (
        <p className={card.error} role="alert">
          {error}
        </p>
      )}
      <div className={card.actions}>
        <Button
          variant="primary"
          size="sm"
          disabled={host === null || minting}
          onClick={() => { void mint(); }}
        >
          {link === null ? "Create phone link" : "Create new phone link"}
        </Button>
      </div>
      {link !== null && (
        <div style={{ display: "flex", gap: 16, alignItems: "flex-start", marginTop: 12 }}>
          <QRCodeSVG value={link.url} size={200} marginSize={4} level="M" role="img" aria-label="Phone pairing QR code" />
          <div style={{ minWidth: 0 }}>
            <p className={card.description}>
              Scan with the phone camera, or open this link on the phone:
            </p>
            <code className={card.linkUrl} style={{ wordBreak: "break-all" }}>
              {link.url}
            </code>
            <p className={card.description}>
              Anyone with this link can pair until it is used or expires —
              keep it private.
            </p>
          </div>
        </div>
      )}
      {sessions !== null && sessions.length > 0 && (
        <div style={{ marginTop: 12 }}>
          <p className={card.description}>Paired devices:</p>
          {sessions.map((session) => (
            <div
              key={session.id}
              style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}
            >
              <span className={card.description}>
                Paired {formatDate(session.createdAt)} · signed in until {formatDate(session.expiresAt)}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => { void revoke(session.id); }}
              >
                Revoke
              </Button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
