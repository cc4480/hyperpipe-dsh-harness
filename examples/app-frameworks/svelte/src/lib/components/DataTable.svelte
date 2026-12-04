<script lang="ts">
	import type { Snippet } from "svelte";

	let {
		props,
	}: {
		props: { caption?: string; columns?: string[]; rows?: string[][] };
		renderNode: Snippet<[unknown]>;
	} = $props();

	let sortCol = $state(-1);
	let sortDir = $state(1);

	const sortedRows = $derived.by(() => {
		const rows = props.rows ?? [];
		if (sortCol < 0) return rows;
		return [...rows].sort((a, b) => {
			const av = a[sortCol] ?? "";
			const bv = b[sortCol] ?? "";
			const an = Number(av);
			const bn = Number(bv);
			if (!Number.isNaN(an) && !Number.isNaN(bn)) return (an - bn) * sortDir;
			return av.localeCompare(bv) * sortDir;
		});
	});

	function toggleSort(i: number) {
		if (sortCol === i) {
			sortDir = sortDir * -1;
		} else {
			sortCol = i;
			sortDir = 1;
		}
	}
</script>

<div class="overflow-x-auto rounded-lg border border-zinc-200 dark:border-zinc-800">
	<table class="w-full text-sm">
		{#if props.caption}
			<caption class="px-3 py-2 text-left text-xs font-medium tracking-wide text-zinc-500 dark:text-zinc-400 uppercase">
				{props.caption}
			</caption>
		{/if}
		<thead>
			<tr class="bg-zinc-50 dark:bg-zinc-800/70">
				{#each props.columns ?? [] as col, i}
					<th
						class="cursor-pointer px-3 py-2 text-left font-semibold whitespace-nowrap text-zinc-700 select-none dark:text-zinc-200"
						onclick={() => toggleSort(i)}
					>
						{col}{sortCol === i ? (sortDir === 1 ? " ↑" : " ↓") : ""}
					</th>
				{/each}
			</tr>
		</thead>
		<tbody>
			{#each sortedRows as row}
				<tr class="border-t border-zinc-100 odd:bg-white even:bg-zinc-50/60 dark:border-zinc-800/60 dark:odd:bg-transparent dark:even:bg-zinc-800/30">
					{#each row as cell}
						<td class="px-3 py-1.5 text-zinc-700 dark:text-zinc-300">{cell}</td>
					{/each}
				</tr>
			{/each}
		</tbody>
	</table>
</div>
