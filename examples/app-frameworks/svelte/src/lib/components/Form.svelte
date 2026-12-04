<script lang="ts">
	import type { Snippet } from "svelte";

	let {
		props,
		renderNode,
	}: {
		props: { children?: unknown };
		renderNode: Snippet<[unknown]>;
	} = $props();
</script>

<!-- A div with role="form", not a <form>, mirroring the repo: fields inside keep
     local state, and a native form element can reset embedded controls. -->
<div role="form" class="flex flex-col gap-4">
	{#if props.children}
		{@render renderNode(props.children)}
	{/if}
</div>
