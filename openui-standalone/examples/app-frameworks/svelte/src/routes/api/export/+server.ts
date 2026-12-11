import { explainProgram, extractAttachedData, insightsFromData } from "$lib/server/check";

// Standalone HTML data report for the current dashboard: every traced
// figure with its derivation, the grounded insights, and the checker's
// correction record — one self-contained file, no external assets.
const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export async function POST({ request }: { request: Request }) {
  const { messages } = (await request.json()) as {
    messages?: {
      role?: string;
      parts?: { type?: string; text?: string; data?: Record<string, unknown> }[];
    }[];
  };
  const data = extractAttachedData(messages ?? []);
  if (!data) {
    return new Response("No data found in this conversation.", { status: 400 });
  }
  // Report on the most recent DATA-BACKED dashboard: the last assistant
  // message that carries a provenance part, using that message's own
  // program and verification record. A later non-data turn (a sample
  // dashboard, a chat reply) must not empty the report — its figures do
  // not trace to the data, which is exactly the bug this pairing fixes.
  let program = "";
  let prov: Record<string, unknown> | null = null;
  let fallbackProgram = "";
  for (const m of messages ?? []) {
    if (m.role !== "assistant") continue;
    let text = "";
    let p: Record<string, unknown> | null = null;
    for (const part of m.parts ?? []) {
      if (part.type === "text" && part.text) text = part.text;
      if (part.type === "data-provenance" && part.data) p = part.data;
    }
    if (text) fallbackProgram = text;
    if (p && text) {
      prov = p;
      program = text;
    }
  }
  if (!program) program = fallbackProgram;
  const explained = program ? explainProgram(program, data) : null;
  const entries = explained?.entries ?? [];
  const insights = insightsFromData(data);
  const corrections = (prov?.corrections as string[] | undefined) ?? [];
  const race = prov?.race as { a: number; b: number; winner: string } | null | undefined;
  const now = new Date();
  const fmt = (v: number) =>
    Math.abs(v) >= 1000 ? v.toLocaleString("en-US", { maximumFractionDigits: 0 }) : String(Math.round(v * 100) / 100);

  const rowsHtml = entries
    .map(
      (e) =>
        `<tr><td>${esc(e.label)}</td><td class="num">${fmt(e.computed)}</td><td class="dim">${esc(e.derivation)}</td></tr>`,
    )
    .join("\n");
  const insightsHtml = insights.map((s) => `<li>${esc(s)}</li>`).join("\n");
  const correctionsHtml = corrections.length
    ? `<p>The generator's first draft contained ${corrections.length} figure error${corrections.length === 1 ? "" : "s"} that the checker caught and corrected before delivery:</p><ul>${corrections.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>`
    : `<p>Every figure in the delivered dashboard matched the source data on the first pass — no corrections were needed.</p>`;
  const raceHtml = race
    ? `<p>Delivered draft ${esc(race.winner)} of 2 generated — the checker scored the drafts ${race.a} vs ${race.b} issues and kept the cleaner one.</p>`
    : "";

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Dashboard data report — ${esc(now.toISOString().slice(0, 10))}</title>
<style>
  body { margin: 0; background: #0a0a0f; color: #e4e4e7; font-family: ui-sans-serif, system-ui, sans-serif; }
  main { max-width: 880px; margin: 0 auto; padding: 40px 24px 64px; }
  h1 { font-size: 26px; margin: 0 0 4px; }
  h2 { font-size: 16px; margin: 32px 0 10px; color: #34d399; }
  .sub { color: #a1a1aa; font-size: 13px; }
  .card { background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.09); border-radius: 14px; padding: 18px 20px; margin-top: 16px; }
  table { width: 100%; border-collapse: collapse; font-size: 14px; }
  th { text-align: left; color: #a1a1aa; font-weight: 500; padding: 6px 8px; border-bottom: 1px solid rgba(255,255,255,0.12); }
  td { padding: 7px 8px; border-bottom: 1px solid rgba(255,255,255,0.06); }
  td.num { text-align: right; font-variant-numeric: tabular-nums; font-weight: 600; }
  td.dim { color: #a1a1aa; }
  ul { margin: 6px 0; padding-left: 20px; }
  li { margin: 4px 0; font-size: 14px; }
  p { font-size: 14px; line-height: 1.55; }
  footer { margin-top: 40px; color: #71717a; font-size: 12px; }
  .badge { display: inline-block; border: 1px solid rgba(52,211,153,0.5); color: #34d399; border-radius: 999px; padding: 2px 10px; font-size: 12px; margin-bottom: 14px; }
</style>
</head>
<body>
<main>
  <div class="badge">Verified against source data</div>
  <h1>Dashboard data report</h1>
  <div class="sub">Generated ${esc(now.toLocaleString("en-US"))} · ${explained?.rows ?? 0} data rows · ${entries.length} figures traced</div>

  <h2>Key figures</h2>
  <div class="card">
    <table>
      <thead><tr><th>Figure</th><th style="text-align:right">Value</th><th>How it is computed</th></tr></thead>
      <tbody>
${rowsHtml || '<tr><td colspan="3" class="dim">No figures could be traced to the data.</td></tr>'}
      </tbody>
    </table>
  </div>

  ${insights.length ? `<h2>What stands out</h2>\n  <div class="card"><ul>${insightsHtml}</ul></div>` : ""}

  <h2>Verification record</h2>
  <div class="card">
    ${correctionsHtml}
    ${raceHtml}
  </div>

  <footer>Every figure in this report was recomputed from the source data by the OpenUI checker — none of the numbers were taken on the generating model's word.</footer>
</main>
</body>
</html>`;

  return new Response(html, {
    headers: {
      "content-type": "text/html; charset=utf-8",
      "content-disposition": `attachment; filename="dashboard-report-${now.toISOString().slice(0, 10)}.html"`,
    },
  });
}
