<script lang="ts">
	import type { Snippet } from "svelte";

	// Sticky bar of filter children (PeriodPicker, ChipFilter, SelectFilter, …).
	// The repo sorts filters into sections and parks Search/Compare on the right;
	// here the children render in the order written, in one wrapping row.
	let {
		props,
		renderNode,
	}: { props: { children?: unknown }; renderNode: Snippet<[unknown]> } = $props();
</script>

<div
	class="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-zinc-200 bg-white/80 px-3 py-2 shadow-sm backdrop-blur dark:border-white/10 dark:bg-zinc-900/60"
>
	{#if props.children}
		{@render renderNode(props.children)}
	{/if}
</div>
