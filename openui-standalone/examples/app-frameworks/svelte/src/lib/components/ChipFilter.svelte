<script lang="ts">
	import type { Snippet } from "svelte";

	type Opt = { value: string; label?: string };

	let {
		props,
	}: {
		props: { value?: string; options?: Opt[]; label?: string };
		renderNode: Snippet<[unknown]>;
	} = $props();

	// Local state only: starts from the value prop, then lives in the pill row.
	let selected = $state(props.value ?? props.options?.[0]?.value ?? "");
</script>

<div class="flex flex-wrap items-center gap-2">
	{#if props.label}
		<span class="text-xs font-medium tracking-wide text-zinc-500 uppercase dark:text-zinc-400">{props.label}</span>
	{/if}
	<div class="flex flex-wrap gap-1.5">
		{#each props.options ?? [] as opt}
			<button
				class="cursor-pointer rounded-full border px-3 py-1 text-sm font-medium transition-colors {selected === opt.value
					? 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900'
					: 'border-zinc-300 bg-white/70 text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800/60 dark:text-zinc-300 dark:hover:bg-zinc-700'}"
				onclick={() => (selected = opt.value)}
			>
				{opt.label ?? opt.value}
			</button>
		{/each}
	</div>
</div>
