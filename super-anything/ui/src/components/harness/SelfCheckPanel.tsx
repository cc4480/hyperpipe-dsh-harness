"use client";

import { CheckCircle2, AlertTriangle, XCircle, RefreshCw, Copy } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { EmptyState, ErrorState, LoadingRows, PanelSection, StatChip } from "./ui";

type Status = "pass" | "warn" | "fail";
type Check = { id: string; label: string; status: Status; detail: string; fix?: string };
type Report = {
  generatedAt: string;
  ok: boolean;
  summary: { pass: number; warn: number; fail: number };
  checks: Check[];
};

const TONE: Record<Status, string> = { pass: "sa-pill-ok", warn: "sa-pill-warn", fail: "sa-pill-danger" };
const ICON: Record<Status, typeof CheckCircle2> = { pass: CheckCircle2, warn: AlertTriangle, fail: XCircle };

/** Self-check: the app's own health matrix, served by /api/selfcheck. */
export default function SelfCheckPanel(_: { section?: string }) {
  const [report, setReport] = useState<Report | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  const run = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/selfcheck", { cache: "no-store" });
      const body = (await res.json()) as Report & { error?: string };
      if (!res.ok) throw new Error(body.error ?? `HTTP ${res.status}`);
      setReport(body);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void run();
  }, [run]);

  const copy = async () => {
    if (!report) return;
    const text = [
      `Self-check ${report.generatedAt}`,
      ...report.checks.map((c) => `${c.status.toUpperCase()} ${c.label}: ${c.detail}${c.fix ? ` (fix: ${c.fix})` : ""}`),
    ].join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setError("Clipboard is unavailable - select the text manually.");
    }
  };

  return (
    <div className="sa-hpanel-body">
      <PanelSection
        title="Self-check"
        hint="Live health of every internal service this app depends on."
        actions={
          <div style={{ display: "flex", gap: 6 }}>
            <button type="button" className="sa-btn sa-btn-ghost" onClick={() => void copy()} disabled={!report} aria-label="Copy report">
              <Copy size={13} /> {copied ? "Copied" : "Copy"}
            </button>
            <button type="button" className="sa-btn sa-btn-ghost" onClick={() => void run()} disabled={loading} aria-label="Run self-check again">
              <RefreshCw size={13} className={loading ? "sa-spin" : undefined} /> Re-run
            </button>
          </div>
        }
      >
        {loading && !report ? <LoadingRows rows={4} /> : null}
        {error ? <ErrorState message={error} retry={() => void run()} /> : null}
        {report ? (
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <StatChip label="Pass" value={String(report.summary.pass)} />
            <StatChip label="Warn" value={String(report.summary.warn)} />
            <StatChip label="Fail" value={String(report.summary.fail)} />
            <StatChip label="Checked" value={new Date(report.generatedAt).toLocaleTimeString()} />
          </div>
        ) : null}
      </PanelSection>

      {report && report.checks.length === 0 ? <EmptyState title="No checks" hint="The health endpoint returned no checks." /> : null}

      {report?.checks.map((c) => {
        const Icon = ICON[c.status];
        return (
          <div key={c.id} className="sa-hrow" style={{ alignItems: "flex-start", flexDirection: "column", gap: 4 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, width: "100%" }}>
              <Icon size={14} aria-hidden="true" />
              <strong style={{ flex: 1 }}>{c.label}</strong>
              <span className={`sa-pill ${TONE[c.status]}`}>{c.status}</span>
            </div>
            <div className="sa-hmuted" style={{ fontSize: 12, wordBreak: "break-word" }}>{c.detail}</div>
            {c.fix ? <div className="sa-hmuted" style={{ fontSize: 12, opacity: 0.85 }}>Fix: {c.fix}</div> : null}
          </div>
        );
      })}
    </div>
  );
}
