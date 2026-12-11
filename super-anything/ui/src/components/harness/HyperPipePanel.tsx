"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { EmptyState, ErrorState, LoadingRows, PanelSection, StatChip } from "./ui";

/** GET /api/hyperpipe: which HyperPipe layers are present on this machine. */
type Binary = { name: string; path: string; exists: boolean };
type Snapshot = {
  toolBinaries: { configured: boolean; binaries: Binary[] };
  sandbox: { configured: boolean };
  mcp3: { present: boolean; entry?: string };
  bwrap: { available: boolean };
};

const obj = (v: unknown): Record<string, unknown> =>
  v !== null && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {};
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const str = (v: unknown): string | undefined => (typeof v === "string" && v ? v : undefined);
const bool = (v: unknown): boolean => v === true;

/** Tolerates a partial payload: the route and this panel land independently. */
function normalize(body: unknown): Snapshot {
  const root = obj(body), binaries = obj(root.toolBinaries), sandbox = obj(root.sandbox), mcp3 = obj(root.mcp3), bwrap = obj(root.bwrap);
  return {
    toolBinaries: {
      configured: bool(binaries.configured),
      binaries: list(binaries.binaries).map((item, i): Binary => {
        const bin = obj(item);
        return { name: str(bin.name) ?? `binary-${i + 1}`, path: str(bin.path) ?? "", exists: bool(bin.exists) };
      }),
    },
    sandbox: { configured: bool(sandbox.configured) },
    mcp3: { present: bool(mcp3.present), entry: str(mcp3.entry) },
    bwrap: { available: bool(bwrap.available) },
  };
}

type Layer = { key: string; title: string; ready: boolean; detail: string; source: "native" | "sidecar" };

function layers(s: Snapshot): Layer[] {
  const found = s.toolBinaries.binaries.filter((b) => b.exists).length;
  const total = s.toolBinaries.binaries.length;
  return [
    { key: "binaries", title: "Tool binaries", source: "native", ready: s.toolBinaries.configured,
      detail: s.toolBinaries.configured ? `${found}/${total} executables found` : "Plugin row is not loaded" },
    { key: "sandbox", title: "Code Mode sandbox", source: "native", ready: s.sandbox.configured,
      detail: s.sandbox.configured ? "Worker pool registered" : "Sandbox service is not configured" },
    { key: "mcp3", title: "MCP3 worker", source: "sidecar", ready: s.mcp3.present,
      detail: s.mcp3.entry ?? (s.mcp3.present ? "Sidecar present" : "Sidecar not found") },
    { key: "bwrap", title: "bwrap confinement", source: "native", ready: s.bwrap.available,
      detail: s.bwrap.available ? "OS confinement available" : "bwrap is not available" },
  ];
}

function LayerCard({ layer }: { layer: Layer }) {
  return (
    <div className="sa-hrow" style={{ flexDirection: "column", alignItems: "stretch", gap: 6 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
        <span style={{ fontWeight: 600, fontSize: 12 }}>{layer.title}</span>
        <span style={{ flex: 1 }} />
        <StatChip label={layer.source} value={layer.ready ? "ready" : "missing"} tone={layer.ready ? "signal" : "danger"} />
      </div>
      <div className="sa-hmuted" style={{ overflowWrap: "anywhere" }}>{layer.detail}</div>
    </div>
  );
}

function BinaryTable({ binaries }: { binaries: Binary[] }) {
  if (binaries.length === 0) {
    return <EmptyState title="No binaries declared" hint="The tool-binaries row exposes no executables in this profile." />;
  }
  return (
    <div style={{ overflowX: "auto" }}>
      <table aria-label="HyperPipe tool binaries" style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
        <thead>
          <tr>
            {["Binary", "Path", "Status"].map((head) => (
              <th key={head} scope="col" style={{ textAlign: "left", padding: "4px 6px", borderBottom: "1px solid var(--sa-line)", color: "var(--sa-muted)", fontWeight: 600 }}>
                {head}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {binaries.map((bin) => (
            <tr key={bin.name}>
              <td style={{ padding: "5px 6px", verticalAlign: "top", fontWeight: 600 }}>{bin.name}</td>
              <td className="sa-mono" style={{ padding: "5px 6px", verticalAlign: "top", overflowWrap: "anywhere" }}>{bin.path || "–"}</td>
              <td style={{ padding: "5px 6px", verticalAlign: "top" }}>
                <StatChip value={bin.exists ? "exists" : "missing"} tone={bin.exists ? "signal" : "danger"} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function HyperPipePanel({ section }: { section?: string }) {
  const [data, setData] = useState<Snapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const sequence = useRef(0);

  const load = useCallback(async () => {
    const request = ++sequence.current;
    setLoading(true);
    try {
      const response = await fetch("/api/hyperpipe", { cache: "no-store" });
      const body = (await response.json().catch(() => null)) as Record<string, unknown> | null;
      if (request !== sequence.current) return;
      if (!response.ok || !body || body.ok === false) setError(str(body?.error) ?? `Request failed (${response.status})`);
      else {
        setData(normalize(body));
        setError(null);
      }
    } catch (failure) {
      if (request === sequence.current) setError(failure instanceof Error ? failure.message : "Network error");
    } finally {
      if (request === sequence.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
    return () => {
      sequence.current += 1;
    };
  }, [load]);

  const all = data ? layers(data) : [];
  const focus = section && all.some((layer) => layer.key === section) ? section : null;
  const shown = focus ? all.filter((layer) => layer.key === focus) : all;
  const ready = all.filter((layer) => layer.ready).length;

  return (
    <div className="sa-hpanel-body" aria-busy={loading}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        <StatChip label="layers" value={data ? `${ready}/${all.length} ready` : "–"} tone={data && ready === all.length ? "signal" : "warn"} />
        <span style={{ flex: 1 }} />
        <button type="button" className="sa-btn sa-btn-ghost" onClick={() => void load()} disabled={loading} aria-label="Refresh HyperPipe status">
          {loading ? "Loading…" : "Refresh"}
        </button>
      </div>

      {error && <ErrorState message={error} retry={() => void load()} busy={loading} />}
      {loading && !data ? <LoadingRows rows={4} label="Loading HyperPipe status…" /> : null}

      {data ? (
        <>
          <PanelSection title="Layers" hint="Native plugin rows run in-process; the MCP3 worker is a confined sidecar.">
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 8 }}>
              {shown.map((layer) => <LayerCard key={layer.key} layer={layer} />)}
            </div>
          </PanelSection>

          <PanelSection title="Tool binaries" hint="Executables exposed as Code Mode tools (bin_<name>), with no MCP server in between.">
            <BinaryTable binaries={data.toolBinaries.binaries} />
          </PanelSection>

          <PanelSection title="Native vs sidecar">
            <p style={{ margin: 0, fontSize: 12, lineHeight: 1.5 }}>
              <b>Native</b> layers are DSH plugin rows in the studio profile (or in-process code): tool-binaries turns local
              executables into Code Mode tools, and bwrap confines the sandbox workers. The <b>MCP3 worker</b> is a sidecar: a
              separate confined Python process that the sandbox plugin talks to over an NDJSON protocol. It is not another port or
              bridge, and the Super-Anything code-mode gateway stays as it is.
            </p>
          </PanelSection>
        </>
      ) : null}
    </div>
  );
}
