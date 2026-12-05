// Server-side checker for generated OpenUI programs ("the loop").
// Catches the defect classes the stress tests exposed: unbalanced structure,
// invented component names, misshapen heatmaps, and — when a data file is
// attached — headline numbers that do not match the data (the model computes
// per-row values well but slips on aggregates). Issues are phrased as exact
// corrections so a repair pass can hand them straight back to the model.

import { CATALOG } from "./catalog";

const CATALOG_SET = new Set(CATALOG);

// ---------------------------------------------------------------------------
// Mini parser for the OpenUI literal subset (strings, numbers, booleans,
// null, arrays, objects, references, nested component calls).

type Lit =
	| string
	| number
	| boolean
	| null
	| Lit[]
	| { [k: string]: Lit }
	| { __call: string; args: Lit[] }
	| { __ref: string };

function isCall(v: Lit): v is { __call: string; args: Lit[] } {
	return typeof v === "object" && v !== null && "__call" in v;
}

function parseValue(src: string, i: number): { v: Lit; i: number } | null {
	const skipWs = () => {
		while (i < src.length && /\s/.test(src[i])) i++;
	};
	skipWs();
	if (i >= src.length) return null;
	const ch = src[i];
	if (ch === '"') {
		let out = "";
		i++;
		while (i < src.length && src[i] !== '"') {
			if (src[i] === "\\" && i + 1 < src.length) {
				out += src[i + 1];
				i += 2;
			} else {
				out += src[i];
				i++;
			}
		}
		return { v: out, i: i + 1 };
	}
	if (ch === "[") {
		const arr: Lit[] = [];
		i++;
		for (;;) {
			skipWs();
			if (src[i] === "]") return { v: arr, i: i + 1 };
			const item = parseValue(src, i);
			if (!item) return null;
			arr.push(item.v);
			i = item.i;
			skipWs();
			if (src[i] === ",") {
				i++;
				continue;
			}
			if (src[i] === "]") return { v: arr, i: i + 1 };
			return null;
		}
	}
	if (ch === "{") {
		const obj: { [k: string]: Lit } = {};
		i++;
		for (;;) {
			skipWs();
			if (src[i] === "}") return { v: obj, i: i + 1 };
			let key: string;
			if (src[i] === '"') {
				const k = parseValue(src, i);
				if (!k || typeof k.v !== "string") return null;
				key = k.v;
				i = k.i;
			} else {
				const m = /^[A-Za-z_$][A-Za-z0-9_$]*/.exec(src.slice(i));
				if (!m) return null;
				key = m[0];
				i += m[0].length;
			}
			skipWs();
			if (src[i] !== ":") return null;
			const val = parseValue(src, i + 1);
			if (!val) return null;
			obj[key] = val.v;
			i = val.i;
			skipWs();
			if (src[i] === ",") {
				i++;
				continue;
			}
			if (src[i] === "}") return { v: obj, i: i + 1 };
			return null;
		}
	}
	const num = /^-?\d+(\.\d+)?([eE][+-]?\d+)?/.exec(src.slice(i));
	if (num && (ch === "-" || (ch >= "0" && ch <= "9"))) {
		return { v: parseFloat(num[0]), i: i + num[0].length };
	}
	const ident = /^[A-Za-z_$][A-Za-z0-9_$]*/.exec(src.slice(i));
	if (ident) {
		const name = ident[0];
		i += name.length;
		skipWs();
		if (src[i] === "(") {
			const args: Lit[] = [];
			i++;
			for (;;) {
				skipWs();
				if (src[i] === ")") return { v: { __call: name, args }, i: i + 1 };
				const arg = parseValue(src, i);
				if (!arg) return null;
				args.push(arg.v);
				i = arg.i;
				skipWs();
				if (src[i] === ",") {
					i++;
					continue;
				}
				if (src[i] === ")") return { v: { __call: name, args }, i: i + 1 };
				return null;
			}
		}
		if (name === "true") return { v: true, i };
		if (name === "false") return { v: false, i };
		if (name === "null") return { v: null, i };
		return { v: { __ref: name }, i };
	}
	return null;
}

// Top-level assignments, so component arguments passed by reference
// (d_values, k1, ...) resolve to the literals they stand for. Without
// this, any call whose data arrives via a variable is invisible to the
// numeric passes.
function assignmentMap(text: string): Map<string, Lit> {
	const map = new Map<string, Lit>();
	const re = /(?:^|\n)\s*([A-Za-z_$][A-Za-z0-9_$]*)\s*=\s*/g;
	let m: RegExpExecArray | null;
	while ((m = re.exec(text)) !== null) {
		const parsed = parseValue(text, re.lastIndex);
		if (parsed) map.set(m[1], parsed.v);
	}
	return map;
}

function resolveRefs(v: Lit, map: Map<string, Lit>, depth = 0): Lit {
	if (depth > 6 || v === null || typeof v !== "object") return v;
	if ("__ref" in v) {
		const t = map.get((v as { __ref: string }).__ref);
		return t !== undefined ? resolveRefs(t, map, depth + 1) : v;
	}
	if (Array.isArray(v)) return v.map((e) => resolveRefs(e, map, depth + 1));
	if ("__call" in v) {
		const c = v as { __call: string; args: Lit[] };
		return { __call: c.__call, args: c.args.map((a) => resolveRefs(a, map, depth + 1)) };
	}
	const o: { [k: string]: Lit } = {};
	for (const k of Object.keys(v)) o[k] = resolveRefs((v as { [k: string]: Lit })[k], map, depth + 1);
	return o;
}

function findCalls(text: string, name: string): Lit[][] {
	const out: Lit[][] = [];
	const map = assignmentMap(text);
	const re = new RegExp(`\\b${name}\\s*\\(`, "g");
	let m: RegExpExecArray | null;
	while ((m = re.exec(text)) !== null) {
		const parsed = parseValue(text, m.index);
		if (parsed && isCall(parsed.v) && parsed.v.__call === name) {
			out.push(parsed.v.args.map((a) => resolveRefs(a, map)));
			re.lastIndex = Math.max(re.lastIndex, parsed.i);
		}
	}
	return out;
}

// Models often write JS-style declarations (const kpis = ...), but the
// OpenLang parser and the checker's assignment scans only recognize bare
// assignments (kpis = ...). A `const` declaration is otherwise dropped
// silently, which reads as "no root" even when the program is complete.
export function normalizeProgramText(text: string): string {
	return text.replace(
		/^(\s*)(?:const|let|var)\s+([A-Za-z_$][A-Za-z0-9_$]*\s*=)/gm,
		"$1$2",
	);
}

// The model's reply mixes prose with the program. The program region is the
// largest fenced block when one exists, else everything from the first
// top-level assignment onward.
function programRegion(text: string): string {
	const normalized = normalizeProgramText(text);
	const fences = [...normalized.matchAll(/```[a-z]*\n([\s\S]*?)```/g)].map((m) => m[1]);
	if (fences.length) return fences.sort((a, b) => b.length - a.length)[0];
	const firstAssign = /^[A-Za-z_$][A-Za-z0-9_$]*\s*=/m.exec(normalized);
	return firstAssign ? normalized.slice(firstAssign.index) : normalized;
}

// Blank out string contents so prose inside labels is never mistaken for
// structure or component calls.
function stripStrings(text: string): string {
	let out = "";
	let inStr = false;
	for (let i = 0; i < text.length; i++) {
		const ch = text[i];
		if (inStr) {
			if (ch === "\\") {
				out += "  ";
				i++;
			} else if (ch === '"') {
				inStr = false;
				out += ch;
			} else out += " ";
			continue;
		}
		if (ch === '"') inStr = true;
		out += ch;
	}
	return out;
}

// ---------------------------------------------------------------------------
// CSV parsing + aggregates

function parseCsv(text: string): string[][] {
	const firstLine = text.split("\n", 1)[0] ?? "";
	const delim = firstLine.includes("\t") ? "\t" : ",";
	const rows: string[][] = [];
	let row: string[] = [];
	let field = "";
	let inQuotes = false;
	const src = text.replace(/\r\n/g, "\n");
	for (let i = 0; i < src.length; i++) {
		const ch = src[i];
		if (inQuotes) {
			if (ch === '"') {
				if (src[i + 1] === '"') {
					field += '"';
					i++;
				} else inQuotes = false;
			} else field += ch;
			continue;
		}
		if (ch === '"') inQuotes = true;
		else if (ch === delim) {
			row.push(field);
			field = "";
		} else if (ch === "\n") {
			row.push(field);
			field = "";
			rows.push(row);
			row = [];
		} else field += ch;
	}
	if (field !== "" || row.length) {
		row.push(field);
		rows.push(row);
	}
	return rows.filter((r) => r.some((c) => c.trim() !== ""));
}

const close = (a: number, b: number) => Math.abs(a - b) <= Math.max(0.51, 0.006 * Math.abs(a));
const near = (a: number, b: number) => Math.abs(a - b) <= 0.1 * Math.max(Math.abs(a), Math.abs(b)) && !close(a, b);
const fmt = (n: number) => (Number.isInteger(n) ? String(n) : String(Math.round(n * 100) / 100));

interface Agg {
	desc: string;
	value: number;
}

function aggregates(rows: string[][]): { totals: Agg[]; byGroup: Map<string, Map<string, Agg[]>> } {
	const header = rows[0].map((h) => h.trim());
	const data = rows.slice(1);
	const numCols: number[] = [];
	const catCols: number[] = [];
	header.forEach((_, ci) => {
		const vals = data.map((r) => (r[ci] ?? "").trim()).filter((v) => v !== "");
		if (vals.length && vals.every((v) => Number.isFinite(Number(v.replace(/[$,]/g, ""))))) numCols.push(ci);
		else catCols.push(ci);
	});
	const num = (r: string[], ci: number) => Number((r[ci] ?? "").replace(/[$,]/g, "")) || 0;

	const totals: Agg[] = [{ desc: "the row count", value: data.length }];
	for (const ci of numCols) {
		totals.push({ desc: `the sum of ${header[ci]}`, value: data.reduce((a, r) => a + num(r, ci), 0) });
	}
	for (let a = 0; a < numCols.length; a++) {
		for (let b = a + 1; b < numCols.length; b++) {
			const [ca, cb] = [numCols[a], numCols[b]];
			totals.push({
				desc: `the sum of ${header[ca]} × ${header[cb]} over all rows`,
				value: data.reduce((s, r) => s + num(r, ca) * num(r, cb), 0),
			});
		}
	}

	// Group aggregates: category -> derivations keyed by group value.
	const byGroup = new Map<string, Map<string, Agg[]>>();
	for (const ci of catCols) {
		const groups = new Map<string, string[][]>();
		for (const r of data) {
			const key = (r[ci] ?? "").trim();
			if (!groups.has(key)) groups.set(key, []);
			groups.get(key)!.push(r);
		}
		if (groups.size < 2 || groups.size > 40) continue;
		const perGroup = new Map<string, Agg[]>();
		for (const [g, grows] of groups) {
			const aggs: Agg[] = [{ desc: `the count of rows where ${header[ci]} is "${g}"`, value: grows.length }];
			for (const ni of numCols) {
				aggs.push({
					desc: `the sum of ${header[ni]} where ${header[ci]} is "${g}"`,
					value: grows.reduce((a, r) => a + num(r, ni), 0),
				});
			}
			for (let a = 0; a < numCols.length; a++) {
				for (let b = a + 1; b < numCols.length; b++) {
					const [ca, cb] = [numCols[a], numCols[b]];
					aggs.push({
						desc: `the sum of ${header[ca]} × ${header[cb]} where ${header[ci]} is "${g}"`,
						value: grows.reduce((s, r) => s + num(r, ca) * num(r, cb), 0),
					});
				}
			}
			perGroup.set(g, aggs);
		}
		byGroup.set(header[ci], perGroup);
	}
	return { totals, byGroup };
}

// ---------------------------------------------------------------------------

export interface ProvenanceEntry {
	label: string;
	shown: number;
	computed: number;
	derivation: string;
}

export interface Provenance {
	rows: number;
	entries: ProvenanceEntry[];
}

// Glass-box pass: for every headline figure in the FINAL program that
// matches a value computed from the attached data, record what it is and
// exactly how the data produces it. This powers the "why this number?"
// panel under a delivered dashboard.
export function explainProgram(rawText: string, csvText: string): Provenance | null {
	const rows = parseCsv(csvText);
	if (rows.length < 2) return null;
	const { totals, byGroup } = aggregates(rows);
	const text = programRegion(rawText);
	const entries: ProvenanceEntry[] = [];
	const seen = new Set<string>();
	const add = (label: string, shown: number, agg: Agg) => {
		const key = `${label}|${agg.desc}`;
		if (seen.has(key)) return;
		seen.add(key);
		entries.push({ label, shown, computed: agg.value, derivation: agg.desc });
	};
	const labelMatches = (a: string, b: string) => {
		const x = a.trim().toLowerCase();
		const y = b.trim().toLowerCase();
		return x === y || x.includes(y) || y.includes(x);
	};
	const numVal = (raw: Lit): number =>
		typeof raw === "number" ? raw : typeof raw === "string" ? Number(raw.replace(/[^0-9.\-]/g, "")) : NaN;

	// KPI / Stat tiles: match against grand totals first, then group sums
	// when the label names the group.
	for (const name of ["Kpi", "Stat", "MetricStat"]) {
		for (const args of findCalls(text, name)) {
			const label = typeof args[0] === "string" ? args[0] : "";
			const value = numVal(args[1]);
			if (!label || !Number.isFinite(value)) continue;
			const t = totals.find((x) => close(x.value, value));
			if (t) {
				add(label, value, t);
				continue;
			}
			for (const [, perGroup] of byGroup) {
				for (const [g, aggs] of perGroup) {
					if (!labelMatches(label, g)) continue;
					const a = aggs.find((x) => close(x.value, value));
					if (a) add(label, value, a);
				}
			}
		}
	}

	// Donut segments, using the same best-derivation matching as the checker.
	for (const args of findCalls(text, "Donut")) {
		const segs: { label: string; value: number }[] = [];
		if (
			Array.isArray(args[0]) &&
			Array.isArray(args[1]) &&
			args[0].every((e) => typeof e === "string") &&
			args[1].every((e) => typeof e === "number") &&
			args[0].length === args[1].length
		) {
			(args[0] as string[]).forEach((label, i) => segs.push({ label, value: (args[1] as number[])[i] }));
		}
		if (segs.length < 2) continue;
		for (const [, perGroup] of byGroup) {
			const groupNames = [...perGroup.keys()];
			const matched = segs.filter((s) => groupNames.some((g) => labelMatches(s.label, g)));
			if (matched.length < 2) continue;
			const derivCount = perGroup.get(groupNames[0])?.length ?? 0;
			const totalKpiValues: number[] = [];
			for (const kargs of findCalls(text, "Kpi")) {
				const lbl = typeof kargs[0] === "string" ? kargs[0] : "";
				const v = numVal(kargs[1]);
				if (/total/i.test(lbl) && Number.isFinite(v)) totalKpiValues.push(v);
			}
			let best: { idx: number; matches: number; score: number } | null = null;
			for (let di = 0; di < derivCount; di++) {
				let matches = 0;
				for (const s of segs) {
					const g = groupNames.find((gn) => labelMatches(s.label, gn));
					const agg = g ? perGroup.get(g)?.[di] : undefined;
					if (agg && close(agg.value, s.value)) matches++;
				}
				const groupSum = groupNames.reduce((a, g) => a + (perGroup.get(g)?.[di]?.value ?? 0), 0);
				const consistent = totalKpiValues.some((v) => close(v, groupSum));
				const score = matches + (consistent ? 100 : 0);
				if (!best || score > best.score) best = { idx: di, matches, score };
			}
			if (best && best.matches >= Math.ceil(segs.length / 2)) {
				for (const s of segs) {
					const g = groupNames.find((gn) => labelMatches(s.label, gn));
					const agg = g ? perGroup.get(g)?.[best.idx] : undefined;
					if (agg && close(agg.value, s.value)) add(s.label, s.value, agg);
				}
			}
			break;
		}
	}

	return { rows: rows.length - 1, entries };
}

// Component-call diff between two programs: how many calls of each
// catalog component each side makes. Powers the surgical-edit report —
// proof that an edit touched only what was asked.
export function componentDiff(
	beforeText: string,
	afterText: string,
): { changed: { name: string; before: number; after: number }[]; unchangedCalls: number } {
	const count = (text: string) => {
		const map = new Map<string, number>();
		for (const name of CATALOG) {
			const re = new RegExp(`\\b${name}\\s*\\(`, "g");
			const n = (text.match(re) ?? []).length;
			if (n) map.set(name, n);
		}
		return map;
	};
	const a = count(beforeText);
	const b = count(afterText);
	const changed: { name: string; before: number; after: number }[] = [];
	let unchangedCalls = 0;
	for (const name of new Set([...a.keys(), ...b.keys()])) {
		const av = a.get(name) ?? 0;
		const bv = b.get(name) ?? 0;
		if (av !== bv) changed.push({ name, before: av, after: bv });
		unchangedCalls += Math.min(av, bv);
	}
	return { changed, unchangedCalls };
}

// Re-evaluate traced figures against a NEW version of the data: each
// entry's derivation string is dataset-independent (column and group
// names only), so the same derivation can be recomputed on the new rows
// and compared with the original value. Powers the change diff.
export function reevaluateEntries(
	entries: ProvenanceEntry[],
	csvText: string,
): { label: string; before: number; after: number | null; derivation: string }[] {
	const rows = parseCsv(csvText);
	if (rows.length < 2) return entries.map((e) => ({ label: e.label, before: e.computed, after: null, derivation: e.derivation }));
	const { totals, byGroup } = aggregates(rows);
	const lookup = new Map<string, number>();
	lookup.set("the row count", rows.length - 1);
	for (const t of totals) lookup.set(t.desc, t.value);
	for (const perGroup of byGroup.values()) {
		for (const aggs of perGroup.values()) {
			for (const a of aggs) lookup.set(a.desc, a.value);
		}
	}
	return entries.map((e) => ({
		label: e.label,
		before: e.computed,
		after: lookup.has(e.derivation) ? (lookup.get(e.derivation) as number) : null,
		derivation: e.derivation,
	}));
}

export function countRows(csvText: string): number {
	const rows = parseCsv(csvText);
	return rows.length < 2 ? 0 : rows.length - 1;
}

// Grounded insights: facts computed from the data itself (never generated
// by the model), surfaced with the dashboard — concentration, spread,
// mix, and per-row averages. Every number here comes out of aggregates().
export function insightsFromData(csvText: string): string[] {
	const rows = parseCsv(csvText);
	if (rows.length < 3) return [];
	const { totals, byGroup } = aggregates(rows);
	const rowCount = rows.length - 1;

	// Primary measure: the largest product total (a revenue-like figure),
	// else the largest plain column sum. Identifier-like numeric columns
	// (a name like "id", or consecutive distinct values 1..N) are not
	// measures — their products dwarf real ones and mean nothing.
	const header = rows[0].map((h) => h.trim());
	const dataRows = rows.slice(1);
	const numColIdx: number[] = [];
	header.forEach((_, ci) => {
		const vals = dataRows.map((r) => (r[ci] ?? "").trim()).filter((v) => v !== "");
		if (vals.length && vals.every((v) => Number.isFinite(Number(v.replace(/[$,]/g, ""))))) numColIdx.push(ci);
	});
	const idLike = new Set<number>();
	for (const ci of numColIdx) {
		if (/id/i.test(header[ci])) {
			idLike.add(ci);
			continue;
		}
		const vals = dataRows.map((r) => Number((r[ci] ?? "").replace(/[$,]/g, "")));
		if (new Set(vals).size === vals.length && Math.max(...vals) - Math.min(...vals) === vals.length - 1) {
			idLike.add(ci);
		}
	}
	// totals layout: [row count, one sum per numeric column, then pairwise
	// products in (a, b) order over the numeric columns.
	const involvesId = (i: number): boolean => {
		if (i <= numColIdx.length) return idLike.has(numColIdx[i - 1]);
		let k = numColIdx.length + 1;
		for (let a = 0; a < numColIdx.length; a++) {
			for (let b = a + 1; b < numColIdx.length; b++) {
				if (k === i) return idLike.has(numColIdx[a]) || idLike.has(numColIdx[b]);
				k++;
			}
		}
		return false;
	};
	let ti = -1;
	for (let i = 1; i < totals.length; i++) {
		if (!totals[i].desc.includes("×") || involvesId(i)) continue;
		if (ti < 0 || totals[i].value > totals[ti].value) ti = i;
	}
	if (ti < 0) {
		for (let i = 1; i < totals.length; i++) {
			if (involvesId(i)) continue;
			if (ti < 0 || totals[i].value > totals[ti].value) ti = i;
		}
	}
	if (ti < 0 || totals[ti].value <= 0) return [];
	const total = totals[ti].value;
	const measureName = totals[ti].desc
		.replace(/^the sum of /, "")
		.replace(/ over all rows$/, "");
	const pct = (v: number) => {
		const p = (v / total) * 100;
		return `${p < 10 ? Math.round(p * 10) / 10 : Math.round(p)}%`;
	};

	// Best category for the measure: 2–12 groups, top share in [25%, 95%].
	let bestCat: { col: string; ranked: { g: string; v: number; n: number }[] } | null = null;
	for (const [col, perGroup] of byGroup) {
		if (perGroup.size < 2 || perGroup.size > 12) continue;
		const ranked = [...perGroup.entries()]
			.map(([g, aggs]) => ({ g, v: aggs[ti]?.value ?? 0, n: aggs[0]?.value ?? 0 }))
			.sort((a, b) => b.v - a.v);
		const sum = ranked.reduce((a, r) => a + r.v, 0);
		if (sum <= 0 || ranked.some((r) => r.v < 0)) continue;
		const share = ranked[0].v / sum;
		if (share < 0.25 || share > 0.95) continue;
		if (!bestCat || ranked[0].v > bestCat.ranked[0].v) bestCat = { col, ranked };
	}

	const out: string[] = [];
	if (bestCat) {
		const [top, bottom] = [bestCat.ranked[0], bestCat.ranked[bestCat.ranked.length - 1]];
		out.push(
			`${top.g} accounts for ${pct(top.v)} of ${measureName} (${fmt(top.v)} of ${fmt(total)}).`,
		);
		// Second category by row count (mix).
		for (const [col, perGroup] of byGroup) {
			if (col === bestCat.col) continue;
			const ranked = [...perGroup.entries()]
				.map(([g, aggs]) => ({ g, n: aggs[0]?.value ?? 0 }))
				.sort((a, b) => b.n - a.n);
			if (ranked.length >= 2 && ranked[0].n > ranked[1].n) {
				out.push(
					`${ranked[0].g} is the most common ${col} — ${ranked[0].n} of ${rowCount} rows (${Math.round((ranked[0].n / rowCount) * 100)}%).`,
				);
				break;
			}
		}
		// Spread or per-row average contrast.
		if (bestCat.ranked.length >= 2 && bottom.v > 0 && top.v / bottom.v >= 2) {
			out.push(`${top.g} is ${Math.round((top.v / bottom.v) * 10) / 10}× ${bottom.g} on ${measureName}.`);
		} else if (top.n > 0 && bottom.n > 0) {
			const aTop = top.v / top.n;
			const aBot = bottom.v / bottom.n;
			if (aBot > 0 && aTop / aBot >= 1.5) {
				out.push(
					`Per row, ${top.g} averages ${fmt(Math.round(aTop * 100) / 100)} of ${measureName} vs ${fmt(Math.round(aBot * 100) / 100)} for ${bottom.g}.`,
				);
			}
		}
	}
	return out.slice(0, 3);
}

export function checkProgram(rawText: string, csvText?: string | null, structuralIssues: string[] = []): string[] {
	const issues: string[] = [...structuralIssues];
	const text = programRegion(rawText);
	const stripped = stripStrings(text);

	if (!/(^|\n)\s*root\s*=/.test(text)) issues.push('The program has no `root = ...` assignment.');

	// Invented components (scan with string contents blanked).
	const seen = new Set<string>();
	for (const m of stripped.matchAll(/\b([A-Z][A-Za-z0-9]*)\s*\(/g)) {
		const name = m[1];
		if (!CATALOG_SET.has(name) && !seen.has(name)) {
			seen.add(name);
			issues.push(`"${name}" is not a real component — it does not exist in the library. Replace it with a real one.`);
		}
	}

	// Heatmap shape.
	for (const args of findCalls(text, "Heatmap")) {
		const [rows, cols, values] = args;
		if (Array.isArray(rows) && Array.isArray(cols) && Array.isArray(values)) {
			if (values.length !== rows.length * cols.length) {
				issues.push(
					`The Heatmap has ${rows.length} rows × ${cols.length} columns = ${rows.length * cols.length} cells but ${values.length} values — provide exactly one value per cell, in row-major order.`,
				);
			}
			for (const [label, arr] of [
				["row", rows],
				["column", cols],
			] as const) {
				const strs = arr.filter((v) => typeof v === "string") as string[];
				if (new Set(strs).size !== strs.length) {
					issues.push(`The Heatmap ${label} labels contain duplicates — each ${label} label must be unique.`);
				}
			}
		}
	}

	if (!csvText) return issues;

	const rows = parseCsv(csvText);
	if (rows.length < 2) return issues;
	const { totals, byGroup } = aggregates(rows);

	// Headline "total" KPIs must match a computed aggregate; a near miss is a slip.
	for (const args of findCalls(text, "Kpi")) {
		const label = typeof args[0] === "string" ? args[0] : "";
		const raw = args[1];
		const value =
			typeof raw === "number" ? raw : typeof raw === "string" ? Number(raw.replace(/[^0-9.\-]/g, "")) : NaN;
		if (!label || !Number.isFinite(value) || !/total/i.test(label)) continue;
		if (totals.some((t) => close(t.value, value))) continue;
		const candidates = totals.filter((t) => near(t.value, value)).sort((a, b) => Math.abs(a.value - value) - Math.abs(b.value - value));
		if (candidates.length) {
			issues.push(
				`The KPI "${label}" shows ${fmt(value)}, but computed from the data it should be ${fmt(candidates[0].value)} (${candidates[0].desc}).`,
			);
			continue;
		}
		// No aggregate matches at all. A dashboard built only from this data
		// cannot invent a total: flag it against the closest computed total
		// when one is plausibly the same quantity (within 40%).
		const closest = [...totals].sort(
			(a, b) =>
				Math.abs(a.value - value) / Math.max(1, Math.abs(value)) -
				Math.abs(b.value - value) / Math.max(1, Math.abs(value)),
		)[0];
		if (closest && Math.abs(closest.value - value) <= 0.4 * Math.max(1, Math.abs(value))) {
			issues.push(
				`The KPI "${label}" shows ${fmt(value)}, but no total computed from the data equals that — the closest is ${fmt(closest.value)} (${closest.desc}). Use a figure computed from the data.`,
			);
		}
	}

	// Donut segments must match the group aggregates of the category they name.
	const labelMatches = (seg: string, group: string) => {
		const a = seg.trim().toLowerCase();
		const b = group.trim().toLowerCase();
		return a === b || a.includes(b) || b.includes(a);
	};
	for (const args of findCalls(text, "Donut")) {
		// Two shapes occur: parallel arrays Donut([labels], [values], ...) and
		// an array of [label, value] pairs (possibly after a title argument).
		const segs: { label: string; value: number }[] = [];
		if (
			Array.isArray(args[0]) &&
			Array.isArray(args[1]) &&
			args[0].every((e) => typeof e === "string") &&
			args[1].every((e) => typeof e === "number") &&
			args[0].length === args[1].length
		) {
			(args[0] as string[]).forEach((label, i) => segs.push({ label, value: (args[1] as number[])[i] }));
		}
		const segsRaw = segs.length
			? null
			: args.find(
					(a) =>
						Array.isArray(a) &&
						a.length >= 2 &&
						a.every(
							(e) =>
								(Array.isArray(e) && typeof e[0] === "string" && typeof e[1] === "number") ||
								(e !== null && typeof e === "object" && !Array.isArray(e)),
						),
				);
		if (!segs.length && !Array.isArray(segsRaw)) continue;
		for (const s of (segsRaw ?? []) as Lit[]) {
			if (Array.isArray(s) && typeof s[0] === "string" && typeof s[1] === "number") segs.push({ label: s[0], value: s[1] });
			else if (s && typeof s === "object" && !Array.isArray(s) && !isCall(s)) {
				const o = s as { [k: string]: Lit };
				const l = o.label ?? o.name;
				const v = o.value;
				if (typeof l === "string" && typeof v === "number") segs.push({ label: l, value: v });
			}
		}
		if (segs.length < 2) continue;
		for (const [, perGroup] of byGroup) {
			const groupNames = [...perGroup.keys()];
			const matched = segs.filter((s) => groupNames.some((g) => labelMatches(s.label, g)));
			if (matched.length < 2 || matched.length < segs.length / 2) continue;
			// Try every derivation (same index across groups) and keep the one
			// that already matches most segments; flag the rest against it.
			const derivCount = perGroup.get(groupNames[0])?.length ?? 0;
			// Consistency bonus: prefer the derivation whose group values sum
			// to a "Total" KPI shown in the same program, so the donut and the
			// headline total can never silently use different math.
			const totalKpiValues: number[] = [];
			for (const kargs of findCalls(text, "Kpi")) {
				const lbl = typeof kargs[0] === "string" ? kargs[0] : "";
				const v =
					typeof kargs[1] === "number"
						? kargs[1]
						: typeof kargs[1] === "string"
							? Number(kargs[1].replace(/[^0-9.\-]/g, ""))
							: NaN;
				if (/total/i.test(lbl) && Number.isFinite(v)) totalKpiValues.push(v);
			}
			let best: { idx: number; matches: number; score: number } | null = null;
			for (let di = 0; di < derivCount; di++) {
				let matches = 0;
				for (const s of segs) {
					const g = groupNames.find((gn) => labelMatches(s.label, gn));
					if (!g) continue;
					const agg = perGroup.get(g)?.[di];
					if (agg && close(agg.value, s.value)) matches++;
				}
				const groupSum = groupNames.reduce((a, g) => a + (perGroup.get(g)?.[di]?.value ?? 0), 0);
				const consistent = totalKpiValues.some((v) => close(v, groupSum));
				const score = matches + (consistent ? 100 : 0);
				if (!best || score > best.score) best = { idx: di, matches, score };
			}
			if (best && best.matches < segs.length) {
				const segSum = segs.reduce((a, s) => a + s.value, 0);
				const sumNearTotal = totals.some((t) => near(t.value, segSum));
				if (best.matches >= Math.ceil(segs.length / 2) || (best.matches >= 1 && sumNearTotal)) {
					for (const s of segs) {
						const g = groupNames.find((gn) => labelMatches(s.label, gn));
						if (!g) continue;
						const agg = perGroup.get(g)?.[best.idx];
						if (agg && !close(agg.value, s.value)) {
							issues.push(`The donut segment "${s.label}" shows ${fmt(s.value)}, but computed from the data it should be ${fmt(agg.value)} (${agg.desc}).`);
						}
					}
				} else if (sumNearTotal) {
					const t = totals.filter((x) => near(x.value, segSum)).sort((a, b) => Math.abs(a.value - segSum) - Math.abs(b.value - segSum))[0];
					issues.push(
						`The donut segments sum to ${fmt(segSum)}, but computed from the data the total should be ${fmt(t.value)} (${t.desc}) — recheck every segment against the data.`,
					);
				} else {
					// The segments match no derivation family, but their sum is
					// plausibly meant to be one of the computed totals: flag
					// every segment against the family that sums to it.
					const t = [...totals]
						.filter((x) => Math.abs(x.value - segSum) <= 0.4 * Math.max(1, Math.abs(segSum)))
						.sort((a, b) => Math.abs(a.value - segSum) - Math.abs(b.value - segSum))[0];
					if (t) {
						let famIdx = -1;
						for (let di = 0; di < derivCount; di++) {
							const gs = groupNames.reduce((a, g) => a + (perGroup.get(g)?.[di]?.value ?? 0), 0);
							if (close(gs, t.value)) {
								famIdx = di;
								break;
							}
						}
						if (famIdx >= 0) {
							for (const s of segs) {
								const g = groupNames.find((gn) => labelMatches(s.label, gn));
								if (!g) continue;
								const agg = perGroup.get(g)?.[famIdx];
								if (agg && !close(agg.value, s.value)) {
									issues.push(
										`The donut segment "${s.label}" shows ${fmt(s.value)}, but computed from the data it should be ${fmt(agg.value)} (${agg.desc}).`,
									);
								}
							}
						}
					}
				}
			}
			break;
		}
	}

	return issues;
}

// Attached-data extraction. Liberal on purpose: the data may arrive as
// the client's [Attached data:] block with a fenced body, as a bare fenced
// block, as raw CSV-shaped text, or mangled — newlines stripped by the
// input path, or split across several user messages. Returns the data
// text ("" when a marker was seen but nothing parseable was found — the
// checker then still runs its structural lint), or null when the
// conversation carries no data at all.
export function extractAttachedData(
  messages: { role?: string; parts?: { type?: string; text?: string }[] }[],
): string | null {
  const userTexts: string[] = [];
  for (const msg of messages) {
    if (msg.role !== "user") continue;
    const text = (msg.parts ?? [])
      .filter((part) => part.type === "text")
      .map((part) => part.text ?? "")
      .join("\n");
    if (text) userTexts.push(text);
  }
  if (!userTexts.length) return null;

  const candidates = [userTexts[userTexts.length - 1], userTexts.join("\n")];
  let sawMarker = false;
  for (const text of candidates) {
    const fences = [...text.matchAll(/```[a-z]*\r?\n([\s\S]*?)```/g)].map(
      (m) => m[1],
    );
    if (fences.length) {
      const data = fences.sort((a, b) => b.length - a.length)[0];
      console.log("[check] extract: fence, " + data.length + " chars");
      return data;
    }
    const region = csvRegion(text);
    if (region) {
      console.log("[check] extract: csv-region, " + region.length + " chars");
      return region;
    }
    const runon = csvRunOn(text);
    if (runon) {
      console.log("[check] extract: run-on, " + runon.length + " chars");
      return runon;
    }
    if (text.includes("[Attached data:")) sawMarker = true;
  }
  if (sawMarker) console.log("[check] extract: marker only, no data found");
  return sawMarker ? "" : null;
}

// A header line with at least two delimiters followed by at least three
// lines with a similar delimiter count reads as CSV/TSV data.
function csvRegion(text: string): string | null {
  const lines = text.split(/\r?\n/);
  const count = (line: string, delim: string) => line.split(delim).length - 1;
  for (let i = 0; i < lines.length; i++) {
    const delim = count(lines[i], "\t") >= 2 ? "\t" : ",";
    const n = count(lines[i], delim);
    if (n < 2) continue;
    const body: string[] = [];
    for (let j = i + 1; j < lines.length; j++) {
      const c = count(lines[j], delim);
      if (lines[j].trim() === "" || c < n - 1 || c > n + 1) break;
      body.push(lines[j]);
    }
    if (body.length >= 3) return [lines[i], ...body].join("\n");
  }
  return null;
}

// Newline-stripped CSV: the whole table arrives as one run-on line where
// each row boundary is a space glued between the last field of one row
// and the first field of the next. Rebuild rows by field count: the
// header's field count is set by the first glued field; after that, a
// field arriving at the last column that contains a space is split at
// its last space — head completes the row, tail starts the next one.
function csvRunOn(text: string): string | null {
  let blob = text;
  let fromFence = false;
  const fenceAt = blob.indexOf("```");
  if (fenceAt >= 0) {
    blob = blob.slice(fenceAt + 3);
    fromFence = true;
  }
  const markerAt = blob.indexOf("[Attached data:");
  if (markerAt >= 0) {
    const close = blob.indexOf("]", markerAt);
    if (close >= 0) blob = blob.slice(close + 1);
  }
  blob = blob.replace(/```/g, " ").trim();
  if (fromFence) blob = blob.replace(/^\s*(csv|tsv|json|text)\b/i, " ").trim();
  if (!blob.includes(",")) return null;

  const fields = blob.split(",").map((f) => f.trim());
  let n = 0;
  for (let i = 1; i < Math.min(fields.length, 24); i++) {
    if (fields[i].includes(" ")) {
      n = i + 1;
      break;
    }
  }
  if (n < 3) return null;

  const rows: string[][] = [];
  let cur: string[] = [];
  for (const f of fields) {
    if (cur.length === n - 1 && f.includes(" ")) {
      const at = f.lastIndexOf(" ");
      cur.push(f.slice(0, at).trim());
      rows.push(cur);
      cur = [f.slice(at + 1).trim()];
    } else {
      cur.push(f);
      if (cur.length === n) {
        rows.push(cur);
        cur = [];
      }
    }
  }
  if (cur.length === n) rows.push(cur);
  if (rows.length < 4) return null;
  return rows.map((r) => r.join(",")).join("\n");
}
