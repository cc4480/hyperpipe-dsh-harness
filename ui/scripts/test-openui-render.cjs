// Offline OpenLang test: parses sample programs with the generated library spec
// (no LLM needed) and simulates the harnessStream line-split SSE accumulation.
// Run: node scripts/test-openui-render.cjs
const { createParser, createStreamingParser } = require("@openuidev/lang-core");
const spec = require("../src/generated/spec.json");

const PROGRAM = `root = Col([head, status, caps, ticket, exec, grid, tbl, chart, formCard])
head = Title("Super-Anything status", "lg")
status = AutonomyStatusPanel("observe", 3, 1, 0, 12, true, 42, 2, 30, true, false, 4)
caps = CapabilityCard("autonomy-anything", "goal-queue", 18, "autonomy_status", "Inspect and drive the goal queue.", true, ["autonomy", "goals"])
ticket = SuperagentTicketCard("T-101", "Fix flaky test", "in_progress", "worker-1", "Investigating", "2026-12-08T00:00:00Z")
exec = ToolExecutionCard("autonomy-anything.autonomy_status", "success", "Fetched status", 128, "{\\"mode\\":\\"observe\\"}")
grid = Grid([Card([Text("A")]), Card([Text("B")])])
tbl = Table(["App", "Tools"], [["rea", 40], ["alterego", 55]])
chart = Chart("bar", [{app: "rea", tools: 40}, {app: "alterego", tools: 55}], "app", ["tools"])
$goal = ""
formCard = Card([Title("New goal", "sm"), Form([Input($goal, "Goal"), Button("Submit", @ToAssistant("Queue goal"))])])
`;

const REQUIRED = ["AutonomyStatusPanel","CapabilityCard","ToolExecutionCard","SuperagentTicketCard","Table","Chart","Form","Card","Grid","Button"];
let fail = 0;
const check = (ok, msg) => { console.log((ok ? "PASS " : "FAIL ") + msg); if (!ok) fail++; };

for (const n of REQUIRED) check(!!spec.components[n], `spec has ${n}`);
check(spec.root === "Col", "root is Col");

function names(n, out = new Set()) {
  if (!n || typeof n !== "object") return out;
  if (Array.isArray(n)) { n.forEach((x) => names(x, out)); return out; }
  if (n.typeName) out.add(n.typeName);
  for (const v of Object.values(n.props ?? n)) names(v, out);
  return out;
}

const r = createParser(spec.schema, spec.root).parse(PROGRAM);
check(r.root !== null, "program produces root");
check((r.meta.errors ?? []).length === 0, `no validation errors ${JSON.stringify(r.meta.errors ?? [])}`);
check(r.meta.unresolved.length === 0, `no unresolved refs ${JSON.stringify(r.meta.unresolved)}`);
check(!r.meta.incomplete, "not incomplete");
const found = names(r.root);
for (const n of REQUIRED) check(found.has(n), `rendered tree contains ${n}`);

// Negative: bad enum + missing required prop must surface errors.
const bad = createParser(spec.schema, spec.root).parse(`root = Col([AutonomyStatusPanel("bogus", 1)])`);
check((bad.meta.errors ?? []).length > 0, "invalid props are reported (negative control)");

// Simulate harnessStream: one SSE frame per line, accumulated by message id.
const frames = PROGRAM.split(/(?<=\n)/).map((line) =>
  `event: messages\ndata: ${JSON.stringify([{ content: line, type: "ai", id: "m0", tool_calls: [], invalid_tool_calls: [], additional_kwargs: {}, response_metadata: {} }, { langgraph_node: "harness" }])}\n\n`);
let acc = "";
const sp = createStreamingParser(spec.schema, spec.root);
let last;
for (const f of frames) {
  const m = /^event: (\w+)\ndata: (.*)\n\n$/s.exec(f);
  acc += JSON.parse(m[2])[0].content;
  last = sp.set(acc);
}
last = sp.set(acc, true);
check(acc === PROGRAM, "SSE frames reassemble to the original program");
check(last.root && (last.meta.errors ?? []).length === 0, "streamed parse final state has no errors");

console.log(fail ? `\n${fail} FAILED` : "\nALL OK");
process.exit(fail ? 1 : 0);
