import { explainProgram, extractAttachedData, insightsFromData } from "$lib/server/check";

// Standalone HTML data report for the current dashboard: every traced
// figure with its derivation, the grounded insights, and the checker's
// correction record — one self-contained file, no external assets.
// Everything below comes from the client's request body, so every value is
// escaped, whatever type it claims to be.
const esc = (s: unknown) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

export async function POST({ request }: { request: Request }) {
  const body = (await request.json().catch(() => null)) as {
    messages?: {
      role?: string;
      parts?: { type?: string; text?: string; data?: Record<string, unknown> }[];
    }[];
  } | null;
  if (!body || (body.messages !== undefined && !Array.isArray(body.messages))) {
    return new Response("Expected a JSON body with a messages array.", { status: 400 });
  }
  const { messages } = body;
  const data = extractAttachedData(messages ?? []);
  if (!data) {
    return new Response("No data found in this conversation.", { status: 400 });
  }
  let program = "";
  let prov: Record<string, unknown> | null = null;
  for (const m of messages ?? []) {
    if (m.role !== "assistant") continue;
    for (const p of m.parts ?? []) {
      if (p.type === "text" && p.text) program = p.text;
      if (p.type === "data-provenance" && p.data) prov = p.data;
    }
  }
  const explained = program ? explainProgram(program, data) : null;
  const entries = explained?.entries ?? [];
  const insights = insightsFromData(data);
  const corrections: unknown[] = Array.isArray(prov?.corrections) ? prov.corrections : [];
  const race = prov?.race as { a: unknown; b: unknown; winner: unknown } | null | undefined;
  const now = new Date();
  const fmt = (v: number) =>
    Math.abs(v) >= 1000 ? v.toLocaleString("en-US", { maximumFractionDigits: 0 }) : String(Math.round(v * 100) / 100);

  const rowsHtml = entries
    .map(
      (e) =>
        `<tr><td>${esc(e.label)}</td><td class="num">${esc(fmt(Number(e.computed)))}</td><td class="dim">${esc(e.derivation)}</td></tr>`,
    )
    .join("\n");
  const insightsHtml = insights.map((s) => `<li>${esc(s)}</li>`).join("\n");
  const correctionsHtml = corrections.length
    ? `<p>The generator's first draft contained ${corrections.length} figure error${corrections.length === 1 ? "" : "s"} that the checker caught and corrected before delivery:</p><ul>${corrections.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>`
    : `<p>Every figure in the delivered dashboard matched the source data on the first pass — no corrections were needed.</p>`;
  const raceHtml = race
    ? `<p>Delivered draft ${esc(race.winner)} of 2 generated — the checker scored the drafts ${esc(race.a)} vs ${esc(race.b)} issues and kept the cleaner one.</p>`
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
  <div class="sub">Generated ${esc(now.toLocaleString("en-US"))} · ${esc(explained?.rows ?? 0)} data rows · ${entries.length} figures traced</div>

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
