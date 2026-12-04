<script lang="ts">
	import type { Snippet } from "svelte";

	let {
		props,
	}: {
		props: { value?: string; placeholder?: string };
		renderNode: Snippet<[unknown]>;
	} = $props();

	// Local state only: starts from the value prop, then lives in the box.
	let text = $state(props.value ?? "");
</script>

<div class="relative inline-block">
	<svg
		class="pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-zinc-400"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		stroke-width="2"
		stroke-linecap="round"
	>
		<circle cx="11" cy="11" r="7" />
		<path d="m20 20-3.5-3.5" />
	</svg>
	<input
		type="search"
		bind:value={text}
		placeholder={props.placeholder ?? "Search"}
		class="w-56 rounded-lg border border-zinc-300 bg-white/80 py-1.5 pr-3 pl-8 text-sm text-zinc-800 backdrop-blur placeholder:text-zinc-400 dark:border-zinc-700 dark:bg-zinc-800/80 dark:text-zinc-100"
	/>
</div>
