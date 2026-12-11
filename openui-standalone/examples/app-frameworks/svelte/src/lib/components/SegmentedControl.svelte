<script lang="ts">
	import type { Snippet } from "svelte";

	type Option = string | { value: string; label: string };

	let {
		props,
	}: {
		props: { value?: string; options?: Option[]; block?: boolean };
		renderNode: Snippet<[unknown]>;
	} = $props();

	const options = $derived(
		(props.options ?? []).map((o) =>
			typeof o === "string" ? { value: o, label: o } : o,
		),
	);

	// Local selection only, seeded from the spec's initial value.
	let selected = $state<string | undefined>(undefined);
	const current = $derived(selected ?? props.value ?? options[0]?.value ?? "");
</script>

<div
	class="inline-flex rounded-lg border border-zinc-200 bg-zinc-100/80 p-0.5 backdrop-blur dark:border-white/10 dark:bg-zinc-800/70 {props.block
		? 'flex w-full'
		: ''}"
	role="radiogroup"
>
	{#each options as o}
		<button
			type="button"
			role="radio"
			aria-checked={current === o.value}
			class="cursor-pointer rounded-md px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors {props.block
				? 'flex-1'
				: ''} {current === o.value
				? 'bg-white text-zinc-900 shadow-sm dark:bg-zinc-100 dark:text-zinc-900'
				: 'text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-100'}"
			onclick={() => (selected = o.value)}
		>
			{o.label}
		</button>
	{/each}
</div>
