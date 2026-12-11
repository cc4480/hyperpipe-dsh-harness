// Parse an uploaded data file (CSV / TSV / JSON) into a compact block that is
// appended to the user's message, so the model builds from the real numbers.

export interface DataFile {
	name: string;
	columns: string[];
	rows: string[][];
	totalRows: number;
	truncated: boolean;
}

const MAX_COLS = 30;
const MAX_ROWS = 250;
const MAX_CELL = 120;

function parseDelimited(text: string, delim: string): string[][] {
	const rows: string[][] = [];
	let row: string[] = [];
	let cell = "";
	let inQuotes = false;
	const pushCell = () => {
		row.push(cell.slice(0, MAX_CELL));
		cell = "";
	};
	const pushRow = () => {
		rows.push(row);
		row = [];
	};
	for (let i = 0; i < text.length; i++) {
		const ch = text[i];
		if (inQuotes) {
			if (ch === '"') {
				if (text[i + 1] === '"') {
					cell += '"';
					i++;
				} else inQuotes = false;
			} else cell += ch;
		} else if (ch === '"') {
			inQuotes = true;
		} else if (ch === delim) {
			pushCell();
		} else if (ch === "\n") {
			pushCell();
			pushRow();
		} else if (ch !== "\r") {
			cell += ch;
		}
	}
	pushCell();
	pushRow();
	return rows.filter((r) => r.some((c) => c.trim() !== ""));
}

export function parseDataFile(name: string, text: string): DataFile | null {
	try {
		if (/\.json$/i.test(name) || text.trimStart().startsWith("[") || text.trimStart().startsWith("{")) {
			const data = JSON.parse(text) as unknown;
			const arr = Array.isArray(data)
				? data
				: (data as { rows?: unknown[] })?.rows;
			if (Array.isArray(arr) && arr.length && typeof arr[0] === "object" && arr[0] !== null) {
				const cols: string[] = [];
				for (const r of arr as Record<string, unknown>[]) {
					for (const k of Object.keys(r)) if (!cols.includes(k) && cols.length < MAX_COLS) cols.push(k);
				}
				const all = (arr as Record<string, unknown>[]).map((r) =>
					cols.map((c) => (r[c] == null ? "" : String(r[c]).slice(0, MAX_CELL))),
				);
				return {
					name,
					columns: cols,
					rows: all.slice(0, MAX_ROWS),
					totalRows: all.length,
					truncated: all.length > MAX_ROWS,
				};
			}
		}
	} catch {
		/* fall through to delimited parsing */
	}
	const firstLine = text.slice(0, text.indexOf("\n") || text.length);
	const delim = firstLine.includes("\t") ? "\t" : ",";
	const raw = parseDelimited(text.replace(/^\uFEFF/, ""), delim);
	if (raw.length < 2) return null;
	const columns = raw[0].slice(0, MAX_COLS);
	const all = raw.slice(1).map((r) => {
		const out = r.slice(0, MAX_COLS);
		while (out.length < columns.length) out.push("");
		return out;
	});
	if (!columns.length || !all.length) return null;
	return {
		name,
		columns,
		rows: all.slice(0, MAX_ROWS),
		totalRows: all.length,
		truncated: all.length > MAX_ROWS,
	};
}

function csvCell(v: string): string {
	return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
}

export function buildDataBlock(df: DataFile): string {
	const csv = [df.columns, ...df.rows].map((r) => r.map(csvCell).join(",")).join("\n");
	return (
		`[Attached data: ${df.name} — ${df.totalRows} rows × ${df.columns.length} columns. ` +
		`Use ONLY the values in this data for every number, total, name and date in your reply — do not invent or estimate data.` +
		(df.truncated ? ` Only the first ${df.rows.length} rows are shown; say so if a total covers more.` : "") +
		`]\n\`\`\`csv\n${csv}\n\`\`\``
	);
}
