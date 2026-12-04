<script lang="ts">
	import type { Snippet } from "svelte";

	type Opt = { value: string; label?: string };

	let {
		props,
	}: {
		props: { value?: string; options?: Opt[]; label?: string };
		renderNode: Snippet<[unknown]>;
	} = $props();

	// Local state only: starts from the value prop, then lives in the dropdown.
	let selected = $state(props.value ?? props.options?.[0]?.value ?? "");
</script>

<label class="flex items-center gap-2">
	{#if props.label}
		<span class="text-xs font-medium tracking-wide text-zinc-500 uppercase dark:text-zinc-400">{props.label}</span>
	{/if}
	<select
		bind:value={selected}
		class="cursor-pointer rounded-lg border border-zinc-300 bg-white/80 px-2.5 py-1.5 text-sm text-zinc-700 backdrop-blur dark:border-zinc-700 dark:bg-zinc-800/80 dark:text-zinc-200"
	>
		{#each props.options ?? [] as opt}
			<option value={opt.value}>{opt.label ?? opt.value}</option>
		{/each}
	</select>
</label>
