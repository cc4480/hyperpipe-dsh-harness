<script lang="ts">
	import type { Snippet } from "svelte";

	type Opt = { value: string; label?: string };

	let {
		props,
	}: {
		props: { value?: string; options?: Opt[]; label?: string };
		renderNode: Snippet<[unknown]>;
	} = $props();

	const DEFAULTS: Opt[] = [
		{ value: "7d", label: "Last 7 days" },
		{ value: "30d", label: "Last 30 days" },
		{ value: "90d", label: "Last 90 days" },
		{ value: "12m", label: "Last 12 months" },
		{ value: "ytd", label: "Year to date" },
	];

	const options = $derived(props.options ?? DEFAULTS);
	// Local state only: a preset key, or "custom" with the two dates below.
	let selected = $state(
		props.value?.includes("..") ? "custom" : (props.value ?? props.options?.[1]?.value ?? "30d"),
	);
	let from = $state(props.value?.includes("..") ? props.value.split("..")[0] : "");
	let to = $state(props.value?.includes("..") ? props.value.split("..")[1] : "");
</script>

<div class="flex flex-wrap items-center gap-2">
	{#if props.label}
		<span class="text-xs font-medium tracking-wide text-zinc-500 uppercase dark:text-zinc-400">{props.label}</span>
	{/if}
	<select
		bind:value={selected}
		class="cursor-pointer rounded-lg border border-zinc-300 bg-white/80 px-2.5 py-1.5 text-sm text-zinc-700 backdrop-blur dark:border-zinc-700 dark:bg-zinc-800/80 dark:text-zinc-200"
	>
		{#each options as opt}
			<option value={opt.value}>{opt.label ?? opt.value}</option>
		{/each}
		<option value="custom">Custom range</option>
	</select>
	{#if selected === "custom"}
		<span class="flex items-center gap-1.5 text-sm text-zinc-500 dark:text-zinc-400">
			<input type="date" bind:value={from} class="rounded-lg border border-zinc-300 bg-white/80 px-2 py-1.5 text-sm text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800/80 dark:text-zinc-200" />
			→
			<input type="date" bind:value={to} class="rounded-lg border border-zinc-300 bg-white/80 px-2 py-1.5 text-sm text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800/80 dark:text-zinc-200" />
		</span>
	{/if}
</div>
