<script lang="ts">
	import type { Snippet } from "svelte";

	let {
		props,
		renderNode,
	}: { props: { title?: string; children?: unknown }; renderNode: Snippet<[unknown]> } = $props();
</script>

<div data-spot class="oui-card oui-dash-card p-4 sm:p-5">
	{#if props.title}
		<h3 class="oui-dash-card-title mb-2.5">{props.title}</h3>
	{/if}
	{#if props.children}
		<div class="space-y-2">
			{@render renderNode(props.children)}
		</div>
	{/if}
</div>
