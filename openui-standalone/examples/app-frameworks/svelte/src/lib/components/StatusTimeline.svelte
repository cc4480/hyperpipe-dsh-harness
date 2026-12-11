<script lang="ts">
	import type { Snippet } from "svelte";

	type State = "good" | "warning" | "bad" | null;

	let {
		props,
	}: {
		props: {
			labels: string[];
			periods: string[];
			states: State[];
		};
		renderNode: Snippet<[unknown]>;
	} = $props();

	// Flat query-row form: labels[i], periods[i], states[i] are one cell each.
	// Rebuild the grid: rows in first-appearance order, columns likewise.
	const grid = $derived.by(() => {
		const rows: string[] = [];
		const cols: string[] = [];
		const cells = new Map<string, State>();
		(props.labels ?? []).forEach((label, i) => {
			const period = props.periods?.[i];
			if (period == null) return;
			if (!rows.includes(label)) rows.push(label);
			if (!cols.includes(period)) cols.push(period);
			cells.set(label + "\u0000" + period, props.states?.[i] ?? null);
		});
		return { rows, cols, cells };
	});
	const colStep = $derived(Math.max(1, Math.ceil(grid.cols.length / 14)));

	const cellCls: Record<string, string> = {
		good: "bg-emerald-500",
		warning: "bg-amber-400",
		bad: "bg-rose-500",
		none: "bg-zinc-200 dark:bg-zinc-800",
	};
	const stateName = (s: State) => (s === "good" ? "Up" : s === "warning" ? "Degraded" : s === "bad" ? "Down" : "No data");
</script>

<div class="rounded-xl border border-zinc-200 bg-white/80 p-4 shadow-sm backdrop-blur dark:border-white/10 dark:bg-zinc-900/60">
	<div class="flex flex-col gap-1.5">
		<div class="flex items-center gap-1 pl-32">
			{#each grid.cols as col, ci}
				<div class="flex-1 text-center font-mono text-[9.5px] text-zinc-400 dark:text-zinc-500">
					{ci % colStep === 0 ? col : ""}
				</div>
			{/each}
		</div>
		{#each grid.rows as row}
			<div class="flex items-center gap-1">
				<div class="w-32 shrink-0 truncate pr-2 text-right text-xs text-zinc-600 dark:text-zinc-300">{row}</div>
				{#each grid.cols as col}
					{@const st = grid.cells.get(row + "\u0000" + col) ?? null}
					<div
						class="h-5 flex-1 rounded-[4px] {cellCls[st ?? 'none']}"
						title="{row} · {col} · {stateName(st)}"
					></div>
				{/each}
			</div>
		{/each}
	</div>
	<div class="mt-3 flex gap-4 text-[11px] text-zinc-500 dark:text-zinc-400">
		<span class="flex items-center gap-1.5"><span class="h-2.5 w-2.5 rounded-sm bg-emerald-500"></span>Up</span>
		<span class="flex items-center gap-1.5"><span class="h-2.5 w-2.5 rounded-sm bg-amber-400"></span>Degraded</span>
		<span class="flex items-center gap-1.5"><span class="h-2.5 w-2.5 rounded-sm bg-rose-500"></span>Down</span>
		<span class="flex items-center gap-1.5"><span class="h-2.5 w-2.5 rounded-sm bg-zinc-200 dark:bg-zinc-800"></span>No data</span>
	</div>
</div>
