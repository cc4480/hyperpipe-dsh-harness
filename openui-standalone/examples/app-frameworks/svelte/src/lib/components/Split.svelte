<script lang="ts">
	let { props }: { props: { labels?: string[]; values?: number[] } } = $props();

	const total = $derived((props.values ?? []).reduce((a, b) => a + b, 0));
	const colors = ["bg-sky-500", "bg-emerald-500", "bg-amber-500"];
</script>

<div>
	<div class="flex h-2.5 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
		{#each props.values ?? [] as v, i}
			<div
				class={colors[i % colors.length]}
				style="width: {total ? (v / total) * 100 : 0}%"
			></div>
		{/each}
	</div>
	<div class="mt-1.5 flex flex-wrap gap-x-3 gap-y-0.5">
		{#each props.labels ?? [] as label, i}
			<span class="flex items-center gap-1 text-xs text-zinc-500 dark:text-zinc-400">
				<span class="h-2 w-2 rounded-sm {colors[i % colors.length]}"></span>
				{label} · {(props.values?.[i] ?? 0).toLocaleString("en-US")}
			</span>
		{/each}
	</div>
</div>
