<script lang="ts">
	import type { Snippet } from "svelte";

	let {
		props,
		renderNode,
	}: { props: { rows?: unknown }; renderNode: Snippet<[unknown]> } = $props();
</script>

<div class="flex flex-col">
	{#if props.rows}
		{@render renderNode(props.rows)}
	{/if}
</div>
