<script lang="ts">
	import type { Snippet } from "svelte";

	let {
		props,
		renderNode,
	}: { props: { items?: unknown }; renderNode: Snippet<[unknown]> } = $props();
</script>

<div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 [&>*]:min-w-0">
	{#if props.items}
		{@render renderNode(props.items)}
	{/if}
</div>
