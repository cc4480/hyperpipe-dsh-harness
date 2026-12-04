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
	class="oui-filter-bar flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-white/8 bg-white/[0.03] px-3 py-2 backdrop-blur"
>
	{#if props.children}
		{@render renderNode(props.children)}
	{/if}
</div>
