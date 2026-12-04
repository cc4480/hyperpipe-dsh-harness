<script lang="ts">
	import type { Snippet } from "svelte";

	// A Column is normally consumed by Table as one of its `columns` entries.
	// Rendered on its own, it shows the column's values as a single-column list.
	type Cell = string | number | null | (number | null)[] | (string | null)[];

	let {
		props,
	}: {
		props: {
			label?: string;
			values?: Cell[];
			kind?: string;
			tones?: Record<string, string>;
		};
		renderNode: Snippet<[unknown]>;
	} = $props();

	const tonePill: Record<string, string> = {
		good: "bg-emerald-50 text-emerald-700 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800",
		bad: "bg-red-50 text-red-700 border-red-300 dark:bg-red-950/60 dark:text-red-300 dark:border-red-800",
		warning: "bg-amber-50 text-amber-700 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800",
		info: "bg-sky-50 text-sky-700 border-sky-300 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800",
		neutral: "bg-zinc-100 text-zinc-600 border-zinc-300 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700",
	};
	const stateDot: Record<string, string> = { good: "bg-emerald-500", warning: "bg-amber-500", bad: "bg-red-500" };

	function sparkPoints(cell: Cell): string {
		if (!Array.isArray(cell)) return "";
		const nums = cell.map((c) => (typeof c === "number" ? c : null));
		const valid = nums.filter((n): n is number => n != null);
		if (valid.length < 2) return "";
		const min = Math.min(...valid);
		const span = Math.max(...valid) - min || 1;
		return nums
			.map((n, i) => (n == null ? null : `${((i / (nums.length - 1)) * 56).toFixed(1)},${(13 - ((n - min) / span) * 11).toFixed(1)}`))
			.filter(Boolean)
			.join(" ");
	}
</script>

<div class="overflow-hidden rounded-xl border border-zinc-200 bg-white/80 backdrop-blur dark:border-white/10 dark:bg-zinc-900/60">
	<div class="bg-zinc-50 px-3 py-2 text-sm font-semibold text-zinc-700 dark:bg-zinc-800/70 dark:text-zinc-200">
		{props.label ?? ""}
	</div>
	{#each props.values ?? [] as cell}
		<div class="border-t border-zinc-100 px-3 py-1.5 text-sm dark:border-zinc-800/60">
			{#if cell == null}
				<span class="text-zinc-400">—</span>
			{:else if props.kind === "badge"}
				<span class="inline-flex rounded-full border px-2 py-0.5 text-xs font-semibold {tonePill[props.tones?.[String(cell)] ?? 'neutral'] ?? tonePill.neutral}">{cell}</span>
			{:else if props.kind === "chip"}
				{#each Array.isArray(cell) ? cell : [cell] as tag}
					{#if tag != null}<span class="mr-1 inline-flex rounded-md bg-zinc-100 px-1.5 py-0.5 text-xs text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">{tag}</span>{/if}
				{/each}
			{:else if props.kind === "progress" && typeof cell === "number"}
				<span class="flex items-center gap-2">
					<span class="h-1.5 w-20 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700"><span class="block h-full rounded-full bg-emerald-500" style="width: {Math.max(0, Math.min(100, cell))}%"></span></span>
					<span class="text-zinc-600 dark:text-zinc-300">{cell}%</span>
				</span>
			{:else if props.kind === "sparkline"}
				<svg width="58" height="16" class="inline-block"><polyline points={sparkPoints(cell)} fill="none" stroke="#0ea5e9" stroke-width="1.5" /></svg>
			{:else if props.kind === "states" && Array.isArray(cell)}
				<span class="flex gap-1">
					{#each cell as s}<span class="h-2 w-2 rounded-full {s == null ? 'bg-zinc-300 dark:bg-zinc-600' : (stateDot[String(s)] ?? 'bg-zinc-300')}"></span>{/each}
				</span>
			{:else if props.kind === "date" && typeof cell === "string"}
				<span class="text-zinc-700 dark:text-zinc-300">{new Date(cell + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span>
			{:else}
				<span class="{props.kind === 'primary' ? 'font-semibold text-zinc-900 dark:text-zinc-50' : 'text-zinc-700 dark:text-zinc-300'}">{Array.isArray(cell) ? cell.join(" ") : cell}</span>
			{/if}
		</div>
	{/each}
</div>
