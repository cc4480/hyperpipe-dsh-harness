<script lang="ts">
	import type { Snippet } from "svelte";

	let {
		props,
		renderNode,
	}: { props: { items?: unknown; height?: number }; renderNode: Snippet<[unknown]> } = $props();
</script>

<div
	class="grid grid-cols-12 items-stretch gap-4 [&>*]:min-w-0"
	style={props.height ? `min-height: ${props.height}px` : undefined}
>
	{#if props.items}
		{@render renderNode(props.items)}
	{/if}
</div>
