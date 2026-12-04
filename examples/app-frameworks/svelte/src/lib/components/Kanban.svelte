<script lang="ts">
	import type { Snippet } from "svelte";

	type Col = { title?: string; items?: string[] };

	let {
		props,
	}: {
		props: { columns?: Col[] };
		renderNode: Snippet<[unknown]>;
	} = $props();
</script>

<div class="flex gap-3 overflow-x-auto pb-1">
	{#each props.columns ?? [] as col}
		<div
			class="flex w-56 shrink-0 flex-col gap-2 rounded-xl border border-zinc-200 bg-zinc-50/70 p-2.5 dark:border-white/10 dark:bg-zinc-900/50"
		>
			<div
				class="flex items-center justify-between px-1 text-xs font-semibold tracking-wide text-zinc-600 uppercase dark:text-zinc-300"
			>
				<span>{col.title ?? ""}</span>
				<span class="rounded-full bg-zinc-200 px-1.5 text-[11px] dark:bg-zinc-700"
					>{col.items?.length ?? 0}</span
				>
			</div>
			{#each col.items ?? [] as item}
				<div
					class="rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-sm text-zinc-700 shadow-sm dark:border-zinc-700/60 dark:bg-zinc-800 dark:text-zinc-200"
				>
					{item}
				</div>
			{/each}
		</div>
	{/each}
</div>
