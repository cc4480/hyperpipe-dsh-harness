"use client";
import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";

type Row = { keys: string; action: string; group: string; harness?: boolean };

/* Harness rows come from @deepseek-ai/dsh-client-ui-shortcuts; Studio rows from keyboard handlers in this app. */
const ROWS: Row[] = [
  { keys: "Mod+/", action: "Open keyboard shortcuts reference", group: "Harness · General", harness: true },
  { keys: "↑ / ↓", action: "Move menu selection", group: "Harness · Menus", harness: true },
  { keys: "Enter", action: "Select menu item", group: "Harness · Menus", harness: true },
  { keys: "Esc", action: "Close menu or top dialog", group: "Harness · Menus", harness: true },
  { keys: "↑ / ↓", action: "Open model menu / move highlight", group: "Studio · Model picker" },
  { keys: "Enter / Space", action: "Pick highlighted model option", group: "Studio · Model picker" },
  { keys: "Esc", action: "Close model picker", group: "Studio · Model picker" },
  { keys: "Esc", action: "Close status popover", group: "Studio · Status pill" },
  { keys: "Enter", action: "Commit settings text field", group: "Studio · Inputs" },
  { keys: "Enter", action: "Inspect plugin by id", group: "Studio · Inputs" },
  { keys: "Enter", action: "Load document path", group: "Studio · Inputs" },
];

const kbd: React.CSSProperties = {
  background: "rgba(128,128,128,.14)", border: "1px solid rgba(128,128,128,.35)",
  borderRadius: 4, padding: "1px 6px", fontSize: 11, whiteSpace: "nowrap",
};

export default function ShortcutsPanel({ section }: { section?: string }) {
  const [query, setQuery] = useState("");
  const [mod, setMod] = useState("Ctrl");
  useEffect(() => {
    setMod(/mac/i.test(navigator.platform || navigator.userAgent) ? "Cmd" : "Ctrl");
  }, []);

  const scope = section === "harness" || section === "studio" ? section : null;
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ROWS.filter((r) => (!scope || (scope === "harness" ? !!r.harness : !r.harness))
      && (!q || `${r.keys} ${r.action} ${r.group}`.toLowerCase().includes(q)));
  }, [query, scope]);
  const groups = [...new Set(rows.map((r) => r.group))];

  return (
    <div className="sa-hpanel-body">
      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <Search size={14} />
        <input style={{ flex: 1 }} placeholder="Search shortcuts or actions…" value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>
      <div className="sa-hmuted">
        Modifiers shown for {mod === "Cmd" ? "macOS" : "Linux / Windows"} ({mod}). “Harness” marks shortcuts owned by the dsh harness.
      </div>
      {rows.length === 0 && <div className="sa-hmuted">No shortcuts match “{query}”.</div>}
      {groups.map((group) => (
        <div key={group} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <b style={{ fontSize: 12 }}>{group}</b>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
            <tbody>
              {rows.filter((r) => r.group === group).map((r, i) => (
                <tr key={`${group}-${i}-${r.keys}`} style={{ borderTop: "1px solid rgba(128,128,128,.18)" }}>
                  <td style={{ padding: "6px 8px", width: 110 }}><kbd style={kbd}>{r.keys.replace(/Mod/g, mod)}</kbd></td>
                  <td style={{ padding: "6px 8px" }}>{r.action}</td>
                  <td style={{ padding: "6px 8px", textAlign: "right" }}>
                    {r.harness && <span className="sa-hmuted" style={{ border: "1px solid rgba(128,128,128,.35)", borderRadius: 999, padding: "1px 6px" }}>Harness</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  );
}
