<script lang="ts">
	import type { Snippet } from "svelte";

	let {
		props,
		renderNode,
	}: {
		props: {
			title?: string;
			description?: string;
			marker?: string;
			children?: unknown;
		};
		renderNode: Snippet<[unknown]>;
	} = $props();
</script>

<!-- The body of one list entry. The marker itself is drawn by List; rendered on
     its own, a ListItem simply shows its content, as in the repo. -->
<div class="min-w-0">
	{#if props.title}
		<div class="text-sm font-medium text-zinc-800 dark:text-zinc-100">{props.title}</div>
	{/if}
	{#if props.description}
		<div class="mt-0.5 text-sm text-zinc-500 dark:text-zinc-400">{props.description}</div>
	{/if}
	{#if props.children}
		<div class="mt-1.5">
			{@render renderNode(props.children)}
		</div>
	{/if}
</div>
