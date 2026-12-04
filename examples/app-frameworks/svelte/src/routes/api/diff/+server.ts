import { json } from "@sveltejs/kit";
import { explainProgram, extractAttachedData, insightsFromData, reevaluateEntries, countRows } from "$lib/server/check";

// Change diff: recompute the dashboard's traced figures against a NEW
// version of its data and report exactly which figures moved. Everything
// is computed from the two datasets — the model is not involved.
export async function POST({ request }: { request: Request }) {
  const { messages, newData } = (await request.json()) as {
    messages?: { role?: string; parts?: { type?: string; text?: string }[] }[];
    newData?: string;
  };
  const oldData = extractAttachedData(messages ?? []);
  if (!oldData) {
    return json({ error: "No data found in this conversation to compare against." }, { status: 400 });
  }
  if (!newData || typeof newData !== "string") {
    return json({ error: "No new data provided." }, { status: 400 });
  }
  let program = "";
  for (const m of messages ?? []) {
    if (m.role !== "assistant") continue;
    const t = (m.parts ?? [])
      .filter((p) => p.type === "text")
      .map((p) => p.text ?? "")
      .join("\n");
    if (t) program = t;
  }
  if (!program) {
    return json({ error: "No dashboard found in this conversation." }, { status: 400 });
  }
  const before = explainProgram(program, oldData);
  if (!before) {
    return json({ error: "Could not parse the data in this conversation." }, { status: 400 });
  }
  // Recompute each traced figure's OWN derivation against the new data —
  // comparing derivations, not whatever the old numbers happen to match.
  const re = reevaluateEntries(before.entries, newData);
  const changes = re.filter(
    (c) => c.after === null || Math.abs(c.before - c.after) > Math.max(0.5, Math.abs(c.before) * 0.001),
  );
  return json({
    changes,
    rowsBefore: before.rows,
    rowsAfter: countRows(newData),
    traced: before.entries.length,
    insights: insightsFromData(newData),
  });
}
