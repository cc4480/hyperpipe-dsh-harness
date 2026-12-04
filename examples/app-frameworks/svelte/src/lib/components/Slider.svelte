<script lang="ts">
	import type { Snippet } from "svelte";

	let {
		props,
	}: {
		props: {
			value?: number;
			min?: number;
			max?: number;
			step?: number;
			label?: string;
			unit?: string;
			marks?: { value: number; label: string }[];
		};
		renderNode: Snippet<[unknown]>;
	} = $props();

	const min = $derived(props.min ?? 0);
	const max = $derived(props.max ?? 100);

	// Local value only, seeded from the spec's initial value.
	let current = $state<number | undefined>(undefined);
	const value = $derived(current ?? props.value ?? min);
</script>

<div>
	<div class="mb-1 flex items-baseline justify-between">
		{#if props.label}
			<span class="text-sm font-medium text-zinc-700 dark:text-zinc-300">{props.label}</span>
		{:else}
			<span></span>
		{/if}
		<span class="text-sm font-semibold text-zinc-900 tabular-nums dark:text-zinc-50">
			{value}{props.unit ?? ""}
		</span>
	</div>
	<input
		type="range"
		class="w-full accent-zinc-900 dark:accent-zinc-100"
		{min}
		{max}
		step={props.step ?? 1}
		value={value}
		aria-label={props.label}
		oninput={(e) => (current = Number((e.target as HTMLInputElement).value))}
	/>
	{#if props.marks?.length}
		<div class="relative mt-0.5 h-4 text-[11px] text-zinc-500 dark:text-zinc-400">
			{#each props.marks as m}
				<span
					class="absolute -translate-x-1/2 whitespace-nowrap"
					style="left: {max > min ? ((m.value - min) / (max - min)) * 100 : 0}%"
				>
					{m.label}
				</span>
			{/each}
		</div>
	{/if}
</div>
