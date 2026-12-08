"use client";

import { useEffect, useState } from "react";
import { ErrorState } from "./ui";

const HARNESS_PROXY_PORT = 3457;
const PROBE_TIMEOUT_MS = 5000;
const PANEL_HEIGHT = "max(360px, calc(100dvh - 160px))";

/** Menu labels from the registry's `section` JSON, tolerant of a bare label. */
function sectionSteps(section?: string): string[] {
  if (!section) return [];
  try {
    const parsed: unknown = JSON.parse(section);
    if (Array.isArray(parsed)) return parsed.map((step) => String(step)).filter(Boolean);
  } catch {
    // Not JSON: treat the whole string as one label.
  }
  return [section];
}

/**
 * The proxy URL for this Studio origin. http(s) pages keep their scheme; a
 * file:// or app:// shell (Electron) has no useful hostname, so it falls back
 * to the loopback proxy. IPv6 hosts are bracketed.
 */
function harnessProxyUrl(section?: string): string {
  const { protocol, hostname } = window.location;
  const scheme = protocol === "https:" ? "https:" : "http:";
  const rawHost = hostname || "127.0.0.1";
  const host = rawHost.includes(":") && !rawHost.startsWith("[") ? `[${rawHost}]` : rawHost;
  const steps = sectionSteps(section);
  const hash = steps.length ? `#sa=${encodeURIComponent(JSON.stringify(steps))}` : "";
  return `${scheme}//${host}:${HARNESS_PROXY_PORT}/${hash}`;
}

type Probe = "checking" | "ready" | "down";

/**
 * Embeds the DeepSeek Harness web UI, served through this app's own harness
 * proxy (scripts/harness-proxy.cjs, port 3457), inside a Studio panel.
 *
 * `section` is an optional JSON array of menu labels; the proxy injects a
 * script that clicks those labels after load, so a Studio menu entry can
 * deep-link into any harness feature that has no native panel yet.
 */
export default function HarnessEmbedPanel({ section }: { section?: string }) {
  const [src, setSrc] = useState<string | null>(null);
  const [probe, setProbe] = useState<Probe>("checking");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let live = true;
    const controller = new AbortController();
    const url = harnessProxyUrl(section);
    setSrc(url);
    setProbe("checking");

    // The iframe's HTTP errors are unreadable cross-origin, so probe the proxy
    // first: an opaque HEAD resolves whenever the proxy answers at all, and
    // rejects on connection refused / timeout / mixed content.
    const timer = setTimeout(() => controller.abort(), PROBE_TIMEOUT_MS);
    fetch(url, { method: "HEAD", mode: "no-cors", cache: "no-store", signal: controller.signal })
      .then(() => {
        if (live) setProbe("ready");
      })
      .catch(() => {
        if (live) setProbe("down");
      })
      .finally(() => clearTimeout(timer));

    return () => {
      live = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, [section, attempt]);

  return (
    <div
      className="sa-hpanel-body"
      style={{ maxWidth: "none", height: PANEL_HEIGHT, minHeight: 0, padding: 0 }}
    >
      {probe === "down" ? (
        <div
          style={{
            display: "flex",
            flex: "1 1 auto",
            flexDirection: "column",
            justifyContent: "center",
            gap: 12,
          }}
        >
          <ErrorState
            message={
              <>
                The harness UI proxy is not answering at <code>{src ?? `:${HARNESS_PROXY_PORT}`}</code>.
                Start it with <code>node scripts/harness-proxy.cjs</code> (or the desktop launcher), then
                retry.
              </>
            }
            retry={() => setAttempt((n) => n + 1)}
            retryLabel="Retry"
          />
          {src ? (
            <div>
              <a className="sa-btn sa-btn-ghost" href={src} target="_blank" rel="noreferrer">
                Open the harness UI in a new tab
              </a>
            </div>
          ) : null}
        </div>
      ) : (
        <div style={{ position: "relative", display: "flex", flex: "1 1 auto", minHeight: 0 }}>
          {src ? (
            <iframe
              title="DeepSeek Harness"
              src={src}
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-downloads allow-modals"
              style={{
                flex: "1 1 auto",
                width: "100%",
                minHeight: 360,
                border: 0,
                borderRadius: 8,
                background: "var(--sa-panel)",
              }}
            />
          ) : null}
          {probe === "checking" ? (
            <div
              className="sa-hmuted"
              role="status"
              style={{
                position: "absolute",
                inset: 0,
                display: "grid",
                placeItems: "center",
                pointerEvents: "none",
                background: "color-mix(in srgb, var(--sa-panel-bg) 72%, transparent)",
              }}
            >
              Connecting to the harness…
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
