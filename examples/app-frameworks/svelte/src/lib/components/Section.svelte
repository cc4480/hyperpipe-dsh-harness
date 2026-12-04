<script lang="ts">
	import type { Snippet } from "svelte";

	let {
		props,
		renderNode,
	}: {
		props: { title?: string; rows?: unknown; description?: string };
		renderNode: Snippet<[unknown]>;
	} = $props();
</script>

<section class="flex flex-col gap-4">
	{#if props.title}
		<div>
			<h2 class="text-lg font-semibold text-zinc-900 dark:text-zinc-50">{props.title}</h2>
			{#if props.description}
				<p class="mt-0.5 text-sm text-zinc-500 dark:text-zinc-400">{props.description}</p>
			{/if}
		</div>
	{/if}
	{#if props.rows}
		{@render renderNode(props.rows)}
	{/if}
</section>
