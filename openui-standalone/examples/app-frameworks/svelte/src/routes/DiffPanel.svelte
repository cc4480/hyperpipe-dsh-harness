<script lang="ts">
	// "What changed" panel: the dashboard's traced figures recomputed
	// against an updated dataset. Amber sibling of the provenance panel.
	type Change = { label: string; before: number | null; after: number | null; derivation: string };
	let {
		data,
		onRebuild,
	}: {
		data: {
			changes: Change[];
			rowsBefore: number;
			rowsAfter: number;
			traced: number;
			insights: string[];
		};
		onRebuild?: () => void;
	} = $props();

	const fmt = (v: number) =>
		Math.abs(v) >= 1000 ? v.toLocaleString("en-US", { maximumFractionDigits: 0 }) : String(Math.round(v * 100) / 100);
	const delta = (c: Change) => {
		if (c.after === null) return "gone";
		if (c.before === null || c.before === 0) return "new";
		const p = ((c.after - c.before) / Math.abs(c.before)) * 100;
		return `${p > 0 ? "+" : ""}${Math.round(p * 10) / 10}%`;
	};
</script>

<div class="mt-3 rounded-xl border border-amber-500/40 bg-amber-500/[0.06] px-3 py-2">
	<div class="flex items-center gap-2 text-[13px] font-medium text-amber-700 dark:text-amber-300">
		<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="shrink-0">
			<path d="M21 12a9 9 0 1 1-2.64-6.36" /><path d="M21 3v6h-6" />
		</svg>
		<span>
			Data updated — {data.rowsBefore} → {data.rowsAfter} rows · {data.changes.length} of {data.traced} traced figure{data.traced === 1 ? "" : "s"} changed
		</span>
	</div>
	{#if data.changes.length}
		<table class="mt-2 w-full text-[13px]">
			<tbody>
				{#each data.changes as c}
					<tr class="border-t border-amber-500/15">
						<td class="py-1 pr-2 text-zinc-600 dark:text-zinc-300">{c.label}</td>
						<td class="py-1 pr-2 text-right text-zinc-400 line-through decoration-zinc-500/60">{c.before === null ? "—" : fmt(c.before)}</td>
						<td class="py-1 pr-2 text-right font-medium text-zinc-700 dark:text-zinc-100">{c.after === null ? "—" : fmt(c.after)}</td>
						<td class="py-1 text-right font-medium {c.before !== null && c.after !== null && c.after < c.before ? 'text-red-500 dark:text-red-400' : 'text-emerald-600 dark:text-emerald-400'}">{delta(c)}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	{:else}
		<p class="mt-1 text-[13px] text-zinc-500 dark:text-zinc-400">Every traced figure is identical under the new data.</p>
	{/if}
	{#if data.insights.length}
		<ul class="mt-2 list-inside list-disc space-y-0.5 text-[13px] text-zinc-500 dark:text-zinc-400">
			{#each data.insights as s}
				<li>{s}</li>
			{/each}
		</ul>
	{/if}
	{#if onRebuild}
		<button
			type="button"
			onclick={onRebuild}
			class="mt-2.5 rounded-lg bg-amber-500 px-3 py-1.5 text-[13px] font-medium text-white transition-colors hover:bg-amber-600 cursor-pointer"
		>
			Rebuild dashboard with the new data
		</button>
	{/if}
</div>
