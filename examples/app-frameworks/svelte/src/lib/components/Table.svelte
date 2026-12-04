<script lang="ts">
	import type { Snippet } from "svelte";

	type FmtObj = { type: string; currency?: string; decimals?: number; prefix?: string; suffix?: string };
	type Fmt = string | FmtObj;
	type Cell = string | number | null | (number | null)[] | (string | null)[];
	type Col = {
		label: string;
		values: Cell[];
		kind?: string;
		format?: Fmt;
		tones?: Record<string, string>;
		goodWhen?: string;
		total?: string;
	};

	let {
		props,
	}: {
		props: { columns?: Col[]; pageSize?: number; totals?: boolean; search?: string; groupBy?: string };
		renderNode: Snippet<[unknown]>;
	} = $props();

	function trimNum(v: number, dec = 1): string {
		return v.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: dec });
	}

	function fmtNum(v: number, f?: Fmt): string {
		if (f == null) return v.toLocaleString("en-US", { maximumFractionDigits: 2 });
		const t = typeof f === "string" ? f : f.type;
		const cur = typeof f === "object" ? (f.currency ?? "USD") : "USD";
		const dec = typeof f === "object" ? f.decimals : undefined;
		const sym = cur === "USD" ? "$" : cur + " ";
		let out: string;
		switch (t) {
			case "compact":
				out = v.toLocaleString("en-US", { notation: "compact", maximumFractionDigits: 2 });
				break;
			case "currency":
				out = sym + v.toLocaleString("en-US", { maximumFractionDigits: 0 });
				break;
			case "currency-compact":
				out = sym + v.toLocaleString("en-US", { notation: "compact", maximumFractionDigits: 2 });
				break;
			case "currency-precise":
				out = sym + v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
				break;
			case "percent":
				out = trimNum(v, dec ?? 1) + "%";
				break;
			case "ratio":
				out = trimNum(v * 100, dec ?? 1) + "%";
				break;
			case "multiplier":
				out = trimNum(v, dec ?? 1) + "x";
				break;
			case "duration":
				out = v >= 60 ? `${Math.floor(v / 60)}m ${Math.round(v % 60)}s` : v < 1 ? `${Math.round(v * 1000)}ms` : trimNum(v, 1) + "s";
				break;
			case "ms":
				out = v >= 1000 ? trimNum(v / 1000, 2) + " s" : `${Math.round(v)} ms`;
				break;
			case "days":
				out = trimNum(v, dec ?? 1) + "d";
				break;
			default:
				out = v.toLocaleString("en-US", { maximumFractionDigits: dec ?? 2 });
		}
		if (typeof f === "object") out = (f.prefix ?? "") + out + (f.suffix ?? "");
		return out;
	}

	function fmtDate(s: string): string {
		const d = new Date(s + (s.length === 10 ? "T00:00:00" : ""));
		return Number.isNaN(d.getTime()) ? s : d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
	}

	function cellText(col: Col, cell: Cell): string {
		if (cell == null) return "";
		if (Array.isArray(cell)) return cell.map((c) => (c == null ? "" : String(c))).join(" ");
		if (typeof cell === "number") {
			if (col.kind === "delta" && col.format == null)
				return (cell > 0 ? "+" : "") + trimNum(cell, 1) + "%";
			return fmtNum(cell, col.format);
		}
		if (col.kind === "date") return fmtDate(cell);
		return cell;
	}

	const tonePill: Record<string, string> = {
		good: "bg-emerald-50 text-emerald-700 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800",
		bad: "bg-red-50 text-red-700 border-red-300 dark:bg-red-950/60 dark:text-red-300 dark:border-red-800",
		warning: "bg-amber-50 text-amber-700 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800",
		info: "bg-sky-50 text-sky-700 border-sky-300 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800",
		neutral: "bg-zinc-100 text-zinc-600 border-zinc-300 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700",
		danger: "bg-red-50 text-red-700 border-red-300 dark:bg-red-950/60 dark:text-red-300 dark:border-red-800",
	};
	const stateDot: Record<string, string> = {
		good: "bg-emerald-500",
		warning: "bg-amber-500",
		bad: "bg-red-500",
	};

	function deltaClass(col: Col, v: number): string {
		if (v === 0 || col.goodWhen === "neutral") return "text-zinc-500 dark:text-zinc-400";
		const good = col.goodWhen === "down" ? v < 0 : v > 0;
		return good ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400";
	}

	function sparkPoints(cell: Cell): string {
		if (!Array.isArray(cell)) return "";
		const nums = cell.map((c) => (typeof c === "number" ? c : null));
		const valid = nums.filter((n): n is number => n != null);
		if (valid.length < 2) return "";
		const min = Math.min(...valid);
		const max = Math.max(...valid);
		const span = max - min || 1;
		return nums
			.map((n, i) => (n == null ? null : `${((i / (nums.length - 1)) * 56).toFixed(1)},${(13 - ((n - min) / span) * 11).toFixed(1)}`))
			.filter(Boolean)
			.join(" ");
	}

	function initials(name: string): string {
		const parts = name.trim().split(/\s+/);
		return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
	}

	const cols = $derived(
		((props.columns ?? []) as unknown[]).map((c) =>
			c && typeof c === "object" && "props" in (c as Record<string, unknown>) && typeof (c as Record<string, unknown>).props === "object"
				? ((c as Record<string, unknown>).props as Col)
				: (c as Col),
		),
	);
	const rowCount = $derived(Math.max(0, ...cols.map((c) => c.values?.length ?? 0)));
	const allRows = $derived.by(() => {
		const rows: Cell[][] = [];
		for (let r = 0; r < rowCount; r++) rows.push(cols.map((c) => c.values?.[r] ?? null));
		const q = (props.search ?? "").trim().toLowerCase();
		return q ? rows.filter((row) => row.some((cell, ci) => cellText(cols[ci], cell).toLowerCase().includes(q))) : rows;
	});

	let sortCol = $state(-1);
	let sortDir = $state(1);
	let page = $state(0);

	const sortedRows = $derived.by(() => {
		if (sortCol < 0) return allRows;
		return [...allRows].sort((a, b) => {
			const av = a[sortCol];
			const bv = b[sortCol];
			if (typeof av === "number" && typeof bv === "number") return (av - bv) * sortDir;
			return String(av ?? "").localeCompare(String(bv ?? "")) * sortDir;
		});
	});

	const pageSize = $derived(props.pageSize ?? 10);
	const grouped = $derived(!!props.groupBy);
	const pageCount = $derived(Math.max(1, Math.ceil(sortedRows.length / pageSize)));
	const pageRows = $derived(grouped ? sortedRows : sortedRows.slice(page * pageSize, page * pageSize + pageSize));

	const groups = $derived.by(() => {
		if (!grouped) return [{ name: "", rows: pageRows }];
		const gi = cols.findIndex((c) => c.label === props.groupBy);
		const out: { name: string; rows: Cell[][] }[] = [];
		for (const row of pageRows) {
			const name = gi >= 0 ? String(row[gi] ?? "") : "";
			let g = out.find((x) => x.name === name);
			if (!g) {
				g = { name, rows: [] };
				out.push(g);
			}
			g.rows.push(row);
		}
		return out;
	});

	function colMax(col: Col): number {
		return Math.max(1, ...col.values.map((v) => (typeof v === "number" ? Math.abs(v) : 0)));
	}

	function totalFor(col: Col): string {
		const nums = allRows.map((r) => r[cols.indexOf(col)]).filter((v): v is number => typeof v === "number");
		if (!nums.length) return "";
		const v = col.total === "average" ? nums.reduce((a, b) => a + b, 0) / nums.length : nums.reduce((a, b) => a + b, 0);
		return fmtNum(v, col.format);
	}

	function toggleSort(i: number) {
		if (sortCol === i) sortDir = sortDir * -1;
		else {
			sortCol = i;
			sortDir = 1;
		}
		page = 0;
	}
</script>

<div class="overflow-auto max-h-[520px] rounded-xl border border-zinc-200 bg-white/80 backdrop-blur dark:border-white/10 dark:bg-zinc-900/60">
	<table class="w-full text-sm">
		<thead>
			<tr class="bg-zinc-50 dark:bg-zinc-800/70">
				{#each cols as col, i}
					<th
						class="sticky top-0 z-10 cursor-pointer bg-zinc-50 px-3 py-2 text-left font-semibold break-words text-zinc-700 select-none dark:bg-zinc-800 dark:text-zinc-200"
						onclick={() => toggleSort(i)}
					>
						{col.label}{sortCol === i ? (sortDir === 1 ? " ↑" : " ↓") : ""}
					</th>
				{/each}
			</tr>
		</thead>
		{#each groups as group}
			<tbody>
				{#if grouped}
					<tr class="bg-zinc-100/80 dark:bg-zinc-800/50">
						<td colspan={cols.length} class="px-3 py-1.5 text-xs font-semibold tracking-wide text-zinc-600 uppercase dark:text-zinc-300">
							{group.name} <span class="font-normal text-zinc-400">({group.rows.length})</span>
						</td>
					</tr>
				{/if}
				{#each group.rows as row}
					<tr class="border-t border-zinc-100 transition-colors hover:bg-zinc-50/80 dark:border-zinc-800/60 dark:hover:bg-zinc-800/40">
						{#each cols as col, ci}
							{@const cell = row[ci]}
							<td class="px-3 py-1.5 break-words {col.kind === 'number' || col.kind === 'delta' || col.kind === 'bar' ? 'text-right' : ''}">
								{#if cell == null}
									<span class="text-zinc-400">—</span>
								{:else if col.kind === "badge"}
									<span class="inline-flex rounded-full border px-2 py-0.5 text-xs font-semibold {tonePill[col.tones?.[String(cell)] ?? 'neutral'] ?? tonePill.neutral}">{cell}</span>
								{:else if col.kind === "chip"}
									{#each Array.isArray(cell) ? cell : [cell] as tag}
										{#if tag != null}<span class="mr-1 inline-flex rounded-md bg-zinc-100 px-1.5 py-0.5 text-xs text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">{tag}</span>{/if}
									{/each}
								{:else if col.kind === "bar" && typeof cell === "number"}
									<span class="flex items-center justify-end gap-2">
										<span class="text-zinc-700 dark:text-zinc-200">{fmtNum(cell, col.format)}</span>
										<span class="h-1.5 w-16 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700"><span class="block h-full rounded-full bg-sky-500" style="width: {Math.min(100, (Math.abs(cell) / colMax(col)) * 100)}%"></span></span>
									</span>
								{:else if col.kind === "delta" && typeof cell === "number"}
									<span class="font-medium {deltaClass(col, cell)}">{cell > 0 ? "▲ " : cell < 0 ? "▼ " : ""}{cellText(col, cell)}</span>
								{:else if col.kind === "progress" && typeof cell === "number"}
									<span class="flex items-center gap-2">
										<span class="h-1.5 w-16 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700"><span class="block h-full rounded-full bg-emerald-500" style="width: {Math.max(0, Math.min(100, cell))}%"></span></span>
										<span class="text-zinc-600 dark:text-zinc-300">{trimNum(cell, 0)}%</span>
									</span>
								{:else if col.kind === "sparkline"}
									<svg width="58" height="16" class="inline-block"><polyline points={sparkPoints(cell)} fill="none" stroke="#0ea5e9" stroke-width="1.5" /></svg>
								{:else if col.kind === "states" && Array.isArray(cell)}
									<span class="flex gap-1">
										{#each cell as s}<span class="h-2 w-2 rounded-full {s == null ? 'bg-zinc-300 dark:bg-zinc-600' : (stateDot[String(s)] ?? 'bg-zinc-300')}"></span>{/each}
									</span>
								{:else if col.kind === "link"}
									<a class="text-sky-600 underline dark:text-sky-400" href={String(cell)} target="_blank" rel="noreferrer">{String(cell).replace(/^https?:\/\//, "").replace(/\/$/, "")}</a>
								{:else if col.kind === "person"}
									<span class="flex items-center gap-2">
										<span class="flex h-6 w-6 items-center justify-center rounded-full bg-zinc-200 text-[10px] font-bold text-zinc-600 dark:bg-zinc-700 dark:text-zinc-200">{initials(String(cell))}</span>
										<span class="text-zinc-700 dark:text-zinc-200">{cell}</span>
									</span>
								{:else if col.kind === "primary"}
									<span class="font-semibold text-zinc-900 dark:text-zinc-50">{cellText(col, cell)}</span>
								{:else}
									<span class="text-zinc-700 dark:text-zinc-300">{cellText(col, cell)}</span>
								{/if}
							</td>
						{/each}
					</tr>
				{/each}
			</tbody>
		{/each}
		{#if props.totals}
			<tfoot>
				<tr class="border-t-2 border-zinc-200 bg-zinc-50 font-semibold dark:border-zinc-700 dark:bg-zinc-800/70">
					{#each cols as col, i}
						<td class="px-3 py-2 text-zinc-800 dark:text-zinc-100 {col.kind === 'number' || col.kind === 'bar' ? 'text-right' : ''}">{i === 0 && !col.total ? "Total" : col.total ? totalFor(col) : ""}</td>
					{/each}
				</tr>
			</tfoot>
		{/if}
	</table>
	{#if !grouped && pageCount > 1}
		<div class="flex items-center justify-between border-t border-zinc-100 px-3 py-2 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
			<span>{sortedRows.length} rows · page {page + 1} of {pageCount}</span>
			<span class="flex gap-1">
				<button class="cursor-pointer rounded border border-zinc-300 px-2 py-0.5 disabled:opacity-40 dark:border-zinc-700" disabled={page === 0} onclick={() => page--}>Prev</button>
				<button class="cursor-pointer rounded border border-zinc-300 px-2 py-0.5 disabled:opacity-40 dark:border-zinc-700" disabled={page >= pageCount - 1} onclick={() => page++}>Next</button>
			</span>
		</div>
	{/if}
</div>
