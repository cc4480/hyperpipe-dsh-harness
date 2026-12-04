<script lang="ts">
	import type { Snippet } from "svelte";

	type FmtObj = { type: string; currency?: string; decimals?: number; prefix?: string; suffix?: string };
	type Fmt = string | FmtObj;

	let {
		props,
	}: {
		props: {
			cohorts?: string[];
			periods?: string[];
			values?: (number | null)[];
			sizes?: number[];
			format?: Fmt;
			view?: string;
			showValues?: boolean;
		};
		renderNode: Snippet<[unknown]>;
	} = $props();

	function fmtVal(v: number, f?: Fmt): string {
		if (f == null) return v.toLocaleString("en-US", { maximumFractionDigits: 1 }) + "%";
		const t = typeof f === "string" ? f : f.type;
		if (t === "percent") return v.toFixed(1) + "%";
		if (t === "ratio") return (v * 100).toFixed(1) + "%";
		if (t === "compact") return v.toLocaleString("en-US", { notation: "compact", maximumFractionDigits: 2 });
		return v.toLocaleString("en-US", { maximumFractionDigits: 2 });
	}

	// Flat per-cell entries joined into a grid by first appearance, as the repo does.
	const grid = $derived.by(() => {
		const cs = props.cohorts ?? [];
		const ps = props.periods ?? [];
		const vs = props.values ?? [];
		const rows: string[] = [];
		const cols: string[] = [];
		const cells = new Map<string, number | null>();
		const sizes = new Map<string, number>();
		cs.forEach((c, i) => {
			if (!rows.includes(c)) rows.push(c);
			if (!cols.includes(ps[i])) cols.push(ps[i]);
			const key = c + "|" + ps[i];
			if (!cells.has(key)) cells.set(key, vs[i] ?? null);
			if (!sizes.has(c) && props.sizes?.[i] != null) sizes.set(c, props.sizes[i]);
		});
		const max = Math.max(1, ...vs.filter((v): v is number => v != null));
		return { rows, cols, cells, sizes, max };
	});

	// Local switch: Percent / Count (people) / None.
	let view = $state(props.view ?? (props.showValues ? "percent" : "none"));

	function cellText(c: string, v: number | null): string {
		if (v == null || view === "none") return "";
		if (view === "people") {
			const s = grid.sizes.get(c);
			return s == null ? "" : Math.round((s * v) / 100).toLocaleString("en-US");
		}
		return fmtVal(v, props.format);
	}
</script>

<div class="overflow-x-auto rounded-xl border border-zinc-200 bg-white/80 p-3 backdrop-blur dark:border-white/10 dark:bg-zinc-900/60">
	<div class="mb-2 flex items-center justify-end gap-1 text-xs">
		{#each ["percent", "people", "none"] as v}
			<button
				class="cursor-pointer rounded-md border px-2 py-0.5 capitalize {view === v ? 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900' : 'border-zinc-300 text-zinc-500 dark:border-zinc-700 dark:text-zinc-400'}"
				onclick={() => (view = v)}
			>
				{v === "people" ? "Count" : v}
			</button>
		{/each}
	</div>
	<table class="w-full border-separate text-sm" style="border-spacing: 2px">
		<thead>
			<tr>
				<th class="px-2 py-1 text-left font-semibold text-zinc-600 dark:text-zinc-300">Cohort</th>
				{#each grid.cols as p}
					<th class="px-1.5 py-1 text-center font-medium break-words text-zinc-500 dark:text-zinc-400">{p}</th>
				{/each}
			</tr>
		</thead>
		<tbody>
			{#each grid.rows as c}
				<tr>
					<td class="px-1.5 py-1 break-words">
						<span class="font-medium text-zinc-800 dark:text-zinc-100">{c}</span>
						{#if grid.sizes.get(c) != null}
							<span class="ml-1.5 text-xs text-zinc-400">{grid.sizes.get(c)?.toLocaleString("en-US")}</span>
						{/if}
					</td>
					{#each grid.cols as p}
						{@const v = grid.cells.get(c + "|" + p) ?? null}
						<td
							class="rounded-md px-2 py-1.5 text-center tabular-nums"
							style={v == null
								? ""
								: `background: rgba(14, 165, 233, ${((v / grid.max) * 0.85).toFixed(2)}); color: ${v / grid.max > 0.55 ? "#fff" : ""}`}
						>
							{#if v == null}<span class="text-zinc-300 dark:text-zinc-600">·</span>{:else}{cellText(c, v)}{/if}
						</td>
					{/each}
				</tr>
			{/each}
		</tbody>
	</table>
</div>
