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
		<div class="oui-section-title">
			<h2 class="text-[15px] font-semibold tracking-tight text-zinc-50">{props.title}</h2>
		</div>
		{#if props.description}
			<p class="-mt-2.5 text-[11.5px] text-zinc-500">{props.description}</p>
		{/if}
	{/if}
	{#if props.rows}
		{@render renderNode(props.rows)}
	{/if}
</section>
