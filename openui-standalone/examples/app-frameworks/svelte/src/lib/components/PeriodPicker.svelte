<script lang="ts">
	import type { Snippet } from "svelte";

	type Opt = { value: string; label?: string };

	let {
		props,
	}: {
		props: { value?: string; options?: Opt[] };
		renderNode: Snippet<[unknown]>;
	} = $props();

	// Local state only: starts from the value prop, then lives in the control.
	let selected = $state(props.value ?? props.options?.[0]?.value ?? "");
</script>

<div class="inline-flex rounded-lg border border-zinc-300 bg-white/70 p-0.5 dark:border-zinc-700 dark:bg-zinc-800/60">
	{#each props.options ?? [] as opt}
		<button
			class="cursor-pointer rounded-md px-3 py-1 text-sm font-medium transition-colors {selected === opt.value
				? 'bg-zinc-900 text-white shadow-sm dark:bg-zinc-100 dark:text-zinc-900'
				: 'text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-100'}"
			onclick={() => (selected = opt.value)}
		>
			{opt.label ?? opt.value}
		</button>
	{/each}
</div>
