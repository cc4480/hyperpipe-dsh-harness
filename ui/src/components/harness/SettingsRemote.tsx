"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { AlertTriangle, Copy, Eye, EyeOff, RefreshCw } from "lucide-react";
import QRCode from "./QRCode";
import { harness } from "./useHarness";

type Availability = "available" | "unreachable-host" | "untrusted-host";
type TicketState = "none" | "pending" | "used" | "expired" | "cancelled" | "replaced";
type Status = {
  url: string;
  availability: Availability;
  loginUrlAllowed: boolean;
  ticket: TicketState;
  pollIntervalMs: number;
};
type Ticket = { id: string; url: string; lifetimeMs: number };
type Pairing = { id: string; code: string; authority: string; sourceIp: string | null; expiresInMs: number };
type PairingList = { requests: Pairing[]; pollIntervalMs: number };

const MIN_POLL_MS = 1000;
const NOTICE: Record<Availability, string> = {
  available: "Use the methods below to sign in to DeepSeek Harness on another device.",
  "unreachable-host":
    "This address cannot be used to sign in from another device; configure a reachable address, such as a LAN address or an already configured public or VPN address.",
  "untrusted-host": "Allow this address in the Host’s trusted hosts before using either login method.",
};
const TICKET_MSG: Record<string, string> = {
  used: "Code used. Check your phone to confirm sign-in.",
  expired: "This code has expired. Create a new one to sign in.",
  replaced: "Another code replaced this one. Create a new code to continue.",
  cancelled: "Login code cancelled.",
};

/** Short human countdown; works from the client deadline only (no Host clock). */
function formatRemaining(ms: number): string {
  const seconds = Math.max(0, Math.ceil(ms / 1000));
  const minutes = Math.floor(seconds / 60);
  return minutes > 0 ? `${minutes}m ${String(seconds % 60).padStart(2, "0")}s` : `${seconds}s`;
}

/** Keep the scheme visible so the value is recognizable, hide the credential. */
function maskLink(url: string): string {
  const scheme = /^[a-z][a-z0-9+.-]*:\/\//i.exec(url)?.[0] ?? "";
  return `${scheme}${"•".repeat(Math.max(8, Math.min(40, url.length - scheme.length)))}`;
}

/**
 * Copy text, falling back to the legacy execCommand path because the async
 * clipboard API is unavailable in insecure contexts such as plain-HTTP LAN.
 * The clipboard write is bounded: a permission prompt that never settles must
 * not leave the button stuck on "Copying…" with no fallback.
 */
async function copyText(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      const written = await Promise.race([
        navigator.clipboard.writeText(text).then(() => true),
        new Promise<boolean>((resolve) => setTimeout(() => resolve(false), 1500)),
      ]);
      if (written) return true;
    } catch {
      /* fall through to the textarea fallback */
    }
  }
  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.top = "0";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

function CopyFallback({ text }: { text: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      <div className="sa-hmuted">Could not copy automatically. Select the text below and copy it manually.</div>
      <input
        readOnly
        autoFocus
        value={text}
        aria-label="Select and copy this text"
        onFocus={(e) => e.currentTarget.select()}
        style={{ width: "100%" }}
      />
    </div>
  );
}

function Warn({ title, text, http }: { title: string; text: string; http: boolean }) {
  return (
    <div className="sa-hrow" style={{ alignItems: "flex-start" }}>
      <AlertTriangle size={14} style={{ flex: "none", marginTop: 2 }} />
      <div className="grow">
        <div style={{ fontSize: 13, fontWeight: 600 }}>{title}</div>
        <div className="sa-hmuted">{text}</div>
        {http ? <div className="sa-hmuted">HTTP sends login credentials without encryption. Use only on a trusted network.</div> : null}
      </div>
    </div>
  );
}

export default function SettingsRemote({ section }: { section?: string }) {
  void section;
  const [status, setStatus] = useState<Status | null>(null);
  const [loadErr, setLoadErr] = useState<string | null>(null);
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [ticketState, setTicketState] = useState<TicketState>("none");
  const [deadline, setDeadline] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const [busy, setBusy] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [link, setLink] = useState<string | null>(null);
  const [linkLoading, setLinkLoading] = useState(false);
  const [showLink, setShowLink] = useState(false);
  const [revealLink, setRevealLink] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const [copyFallback, setCopyFallback] = useState<{ what: string; text: string } | null>(null);
  const [pairing, setPairing] = useState<PairingList | null>(null);
  const [pairingAt, setPairingAt] = useState(0);
  const [pairErr, setPairErr] = useState<string | null>(null);
  const [origin, setOrigin] = useState("");
  const ticketRef = useRef<Ticket | null>(null);
  ticketRef.current = ticket;
  // Sequence guards: a slow response must never overwrite a newer one.
  const statusSeq = useRef(0);
  const pairingSeq = useRef(0);

  const load = useCallback(async () => {
    const seq = ++statusSeq.current;
    // On mount there is no invitation, so id is null. While one is pending its
    // id lets the Host report whether it was used, expired, cancelled or replaced.
    const id = ticketRef.current?.id ?? null;
    try {
      const r = await harness<Status>("remoteConnection/status", { id });
      if (seq !== statusSeq.current) return;
      if (r.ok) {
        setStatus(r.value);
        setLoadErr(null);
        if (ticketRef.current) {
          const next = r.value.ticket;
          setTicketState(next === "none" ? "replaced" : next);
          if (next !== "pending") setTicket(null);
        }
      } else {
        setLoadErr(r.error.message);
      }
    } catch (e) {
      if (seq === statusSeq.current) setLoadErr(e instanceof Error ? e.message : String(e));
    }
  }, []);

  const loadPairing = useCallback(async () => {
    const seq = ++pairingSeq.current;
    try {
      const r = await harness<PairingList>("remoteConnection/pairingRequests", {});
      if (seq !== pairingSeq.current) return;
      if (r.ok) {
        setPairing(r.value);
        setPairingAt(Date.now());
        setPairErr(null);
      } else {
        setPairErr(r.error.message);
      }
    } catch (e) {
      if (seq === pairingSeq.current) setPairErr(e instanceof Error ? e.message : String(e));
    }
  }, []);

  // Status poll: self-scheduling so a slow call can never overlap the next one,
  // at the interval the Host reports, cleared on unmount. The interval lives in
  // a ref so a newly reported value adjusts the next delay without restarting
  // the loop (a restart would fire an immediate duplicate request).
  const statusPollMs = useRef(2000);
  statusPollMs.current = Math.max(MIN_POLL_MS, status?.pollIntervalMs ?? 2000);
  useEffect(() => {
    let live = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const tick = async () => {
      if (!live) return;
      try {
        await load();
      } catch {
        /* load() surfaces its own errors through loadErr */
      } finally {
        if (live) timer = setTimeout(() => void tick(), statusPollMs.current);
      }
    };
    void tick();
    return () => {
      live = false;
      if (timer !== undefined) clearTimeout(timer);
    };
  }, [load]);

  // Pairing poll, same non-overlapping pattern and interval handling.
  const pairingPollMs = useRef(2000);
  pairingPollMs.current = Math.max(MIN_POLL_MS, pairing?.pollIntervalMs ?? 2000);
  useEffect(() => {
    let live = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const tick = async () => {
      if (!live) return;
      try {
        await loadPairing();
      } catch {
        /* loadPairing() surfaces its own errors through pairErr */
      } finally {
        if (live) timer = setTimeout(() => void tick(), pairingPollMs.current);
      }
    };
    void tick();
    return () => {
      live = false;
      if (timer !== undefined) clearTimeout(timer);
    };
  }, [loadPairing]);

  // Clock for the invitation and pairing countdowns.
  useEffect(() => {
    if (!ticket && !(pairing && pairing.requests.length > 0)) return;
    const t = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(t);
  }, [ticket, pairing]);

  useEffect(() => {
    if (typeof window !== "undefined") setOrigin(window.location.origin);
  }, []);

  // The login link carries a credential: fetch only on demand and drop it when hidden.
  useEffect(() => {
    if (!showLink || !status?.loginUrlAllowed) {
      setLink(null);
      setLinkLoading(false);
      setRevealLink(false);
      return;
    }
    let live = true;
    setLinkLoading(true);
    setErr(null);
    void harness<string>("remoteConnection/loginUrl", {})
      .then((r) => {
        if (!live) return;
        if (r.ok) setLink(r.value);
        else setErr(r.error.message);
      })
      .catch((e: unknown) => {
        if (live) setErr(e instanceof Error ? e.message : String(e));
      })
      .finally(() => {
        if (live) setLinkLoading(false);
      });
    return () => {
      live = false;
    };
  }, [showLink, status?.loginUrlAllowed]);

  useEffect(() => {
    if (ticket && deadline && now >= deadline) {
      setTicket(null);
      setTicketState("expired");
    }
  }, [ticket, deadline, now]);

  const copy = async (what: string, text: string) => {
    setCopyFallback(null);
    const ok = await copyText(text);
    if (!ok) {
      setCopyFallback({ what, text });
      return;
    }
    setCopied(what);
    window.setTimeout(() => setCopied((c) => (c === what ? null : c)), 2000);
  };

  const copyLink = async () => {
    setBusy("copy-link");
    setErr(null);
    try {
      const r = await harness<string>("remoteConnection/loginUrl", {});
      if (r.ok) await copy("link", r.value);
      else setErr(r.error.message);
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(null);
    }
  };

  const create = async () => {
    // Discard any status response still in flight for an older invitation.
    statusSeq.current += 1;
    setBusy("create");
    setErr(null);
    setCopyFallback(null);
    try {
      const r = await harness<Ticket>("remoteConnection/create", {});
      if (r.ok) {
        setTicket(r.value);
        setTicketState("pending");
        setDeadline(Date.now() + r.value.lifetimeMs);
        setNow(Date.now());
      } else {
        setErr("Could not confirm code creation. A code may still be valid; creating a new one replaces it. " + r.error.message);
      }
    } catch (e) {
      setErr("Could not confirm code creation. A code may still be valid; creating a new one replaces it. " + (e instanceof Error ? e.message : String(e)));
    } finally {
      setBusy(null);
    }
  };

  const cancel = async () => {
    const current = ticket;
    if (!current) return;
    statusSeq.current += 1;
    setBusy("cancel");
    setErr(null);
    setCopyFallback(null);
    try {
      const r = await harness<string>("remoteConnection/cancel", { id: current.id });
      if (r.ok) {
        setTicket(null);
        setDeadline(0);
        setTicketState(r.value === "none" ? "replaced" : (r.value as TicketState));
      } else {
        setErr("Could not confirm cancellation. This code may still work; try cancelling again. " + r.error.message);
      }
    } catch (e) {
      setErr("Could not confirm cancellation. This code may still work; try cancelling again. " + (e instanceof Error ? e.message : String(e)));
    } finally {
      setBusy(null);
    }
  };

  const decide = async (id: string, decision: "allow" | "deny") => {
    setBusy(`${id}:${decision}`);
    setPairErr(null);
    try {
      const r = await harness<string>("remoteConnection/decidePairing", { id, decision });
      if (!r.ok) setPairErr(r.error.message);
      else if (r.value === "unavailable") setPairErr("This request is no longer available.");
      else setPairing((p) => (p ? { ...p, requests: p.requests.filter((q) => q.id !== id) } : p));
    } catch (e) {
      setPairErr(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(null);
    }
    void loadPairing();
  };

  const remainingMs = ticket ? Math.max(0, deadline - now) : 0;
  const pairingAge = pairingAt ? Math.max(0, now - pairingAt) : 0;
  const http = status?.url.startsWith("http:") === true;
  const available = status?.availability === "available";

  return (
    <div className="sa-hpanel-body">
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <h3 style={{ margin: 0, flex: 1 }}>Remote connection</h3>
        <button
          type="button"
          className="sa-btn sa-btn-ghost"
          onClick={() => {
            void load();
            void loadPairing();
          }}
        >
          <RefreshCw size={13} /> Refresh
        </button>
      </div>
      {!status && !loadErr ? <div className="sa-hmuted">Loading remote connection…</div> : null}
      {loadErr ? (
        <div role="alert" style={{ color: "#e5484d", fontSize: 12 }}>
          Could not load remote connection settings. {loadErr}
        </div>
      ) : null}
      {status ? (
        status.availability === "available" ? (
          <div className="sa-hmuted">{NOTICE.available}</div>
        ) : (
          <div className="sa-hrow" role="status" style={{ alignItems: "flex-start" }}>
            <AlertTriangle size={14} style={{ flex: "none", marginTop: 2 }} />
            <div className="grow" style={{ fontSize: 13 }}>
              {NOTICE[status.availability]}
            </div>
          </div>
        )
      ) : null}

      {status?.availability === "unreachable-host" && origin ? (
        <section
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 8,
            border: "1px solid rgba(128,128,128,.25)",
            borderRadius: 8,
            padding: 10,
          }}
        >
          <h4 style={{ margin: 0, fontSize: 13 }}>Studio address (this app)</h4>
          <div className="sa-hmuted">
            A phone on the same network can reach Studio at this address. The harness invitation above still needs a harness
            address the other device can reach.
          </div>
          <code style={{ fontSize: 12, wordBreak: "break-all" }}>{origin}</code>
          <div style={{ display: "flex", justifyContent: "center" }}>
            <QRCode value={origin} size={160} label="QR code for the Studio address" />
          </div>
        </section>
      ) : null}

      {err ? (
        <div role="alert" style={{ color: "#e5484d", fontSize: 12 }}>
          {err}
        </div>
      ) : null}

      {status ? (
        <section style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <h4 style={{ margin: "8px 0 0", fontSize: 13 }}>Access address</h4>
          <div className="sa-hrow">
            <div className="grow" style={{ minWidth: 0 }}>
              <div className="sa-hmuted">Remote access status: {status.availability}</div>
              <code style={{ fontSize: 12, wordBreak: "break-all" }}>{status.url}</code>
              <div className="sa-hmuted">
                Login link: {status.loginUrlAllowed ? "available for this address" : "not available for this address"}
              </div>
            </div>
            {status.loginUrlAllowed ? (
              <>
                <button
                  type="button"
                  className="sa-btn sa-btn-ghost"
                  onClick={() => {
                    setShowLink((s) => !s);
                    setCopyFallback((c) => (c?.what === "link" ? null : c));
                  }}
                  aria-label={showLink ? "Hide login link" : "Show login link"}
                >
                  {showLink ? <EyeOff size={12} /> : <Eye size={12} />} {showLink ? "Hide login link" : "Show login link"}
                </button>
                <button type="button" className="sa-btn sa-btn-ghost" disabled={busy !== null} onClick={() => void copyLink()}>
                  <Copy size={12} /> {busy === "copy-link" ? "Copying…" : copied === "link" ? "Link copied" : "Copy link"}
                </button>
              </>
            ) : null}
          </div>
          {showLink && status.loginUrlAllowed ? (
            <div className="sa-hrow">
              <div className="grow" style={{ minWidth: 0 }}>
                <div className="sa-hmuted">Login link{linkLoading ? " · loading…" : ""}</div>
                <code style={{ fontSize: 12, wordBreak: "break-all" }}>
                  {link ? (revealLink ? link : maskLink(link)) : "…"}
                </code>
              </div>
              <button
                type="button"
                className="sa-btn sa-btn-ghost"
                disabled={!link}
                onClick={() => setRevealLink((v) => !v)}
                aria-label={revealLink ? "Hide login link value" : "Reveal login link value"}
              >
                {revealLink ? <EyeOff size={12} /> : <Eye size={12} />} {revealLink ? "Hide" : "Reveal"}
              </button>
            </div>
          ) : null}
          {copyFallback?.what === "link" ? <CopyFallback text={copyFallback.text} /> : null}
          {copied === "link" || showLink ? (
            <Warn
              title="Keep this login link private"
              http={http}
              text="This link contains sign-in credentials; anyone who can reach this address can use it to sign in. Send it only to your own devices; do not share it publicly. Restarting the server invalidates the link."
            />
          ) : null}
        </section>
      ) : null}

      {available ? (
        <section style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <h4 style={{ margin: "8px 0 0", fontSize: 13, flex: 1 }}>QR code login</h4>
            <button type="button" className="sa-btn sa-btn-primary" disabled={busy !== null} onClick={() => void create()}>
              {busy === "create" ? "Creating login code…" : ticket || ticketState !== "none" ? "Regenerate" : "Create QR code"}
            </button>
            {ticket ? (
              <button type="button" className="sa-btn sa-btn-ghost" disabled={busy !== null} onClick={() => void cancel()}>
                {busy === "cancel" ? "Cancelling…" : "Cancel"}
              </button>
            ) : null}
          </div>
          {ticket ? (
            <div className="sa-hrow" style={{ flexDirection: "column", alignItems: "stretch" }}>
              <div className="sa-hmuted" role="timer">
                Expires in {formatRemaining(remainingMs)}
              </div>
              <div style={{ display: "flex", justifyContent: "center" }}>
                <QRCode value={ticket.url} size={220} label="One-time login QR code" />
              </div>
              <div className="sa-hmuted">One-time login URL (open on the other device, or paste into a QR generator you trust):</div>
              <code style={{ fontSize: 12, wordBreak: "break-all" }}>{ticket.url}</code>
              <div>
                <button type="button" className="sa-btn sa-btn-ghost" onClick={() => void copy("ticket", ticket.url)}>
                  <Copy size={12} /> {copied === "ticket" ? "Copied" : "Copy one-time link"}
                </button>
              </div>
              {copyFallback?.what === "ticket" ? <CopyFallback text={copyFallback.text} /> : null}
              <Warn
                title="Keep this code private"
                http={http}
                text="Anyone with this code can sign in until it is used or expires. Keep it private."
              />
            </div>
          ) : TICKET_MSG[ticketState] ? (
            <div className="sa-hmuted" role="status">
              {TICKET_MSG[ticketState]}
            </div>
          ) : null}
        </section>
      ) : null}

      <section style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <h4 style={{ margin: "8px 0 0", fontSize: 13 }}>Pairing requests</h4>
        {pairErr ? (
          <div role="alert" style={{ color: "#e5484d", fontSize: 12 }}>
            {pairErr}
          </div>
        ) : null}
        {pairing && pairing.requests.length === 0 ? (
          <div className="sa-hmuted">No pending requests. Browsers asking to sign in will appear here for approval.</div>
        ) : null}
        {pairing?.requests.map((q) => {
          const left = q.expiresInMs - pairingAge;
          const expired = left <= 0;
          return (
            <div key={q.id} className="sa-hrow">
              <div className="grow">
                <div style={{ fontSize: 13 }}>
                  Code <code>{q.code}</code> from {q.sourceIp ?? "unknown address"}
                </div>
                <div className="sa-hmuted">
                  {q.authority} · {expired ? "expired" : `expires in ${formatRemaining(left)}`}
                </div>
              </div>
              <button
                type="button"
                className="sa-btn sa-btn-primary"
                disabled={busy !== null || expired}
                onClick={() => void decide(q.id, "allow")}
              >
                {busy === `${q.id}:allow` ? "Allowing…" : "Allow"}
              </button>
              <button
                type="button"
                className="sa-btn sa-btn-ghost"
                disabled={busy !== null || expired}
                onClick={() => void decide(q.id, "deny")}
              >
                {busy === `${q.id}:deny` ? "Denying…" : "Deny"}
              </button>
            </div>
          );
        })}
      </section>
    </div>
  );
}
