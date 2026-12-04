<script lang="ts">
	import type { Snippet } from "svelte";

	let {
		props,
		renderNode,
	}: { props: { columns?: number; children?: unknown }; renderNode: Snippet<[unknown]> } =
		$props();

	const colClasses: Record<number, string> = {
		2: "sm:grid-cols-2",
		3: "sm:grid-cols-3",
		4: "sm:grid-cols-4",
	};
</script>

<div class="oui-enter grid grid-cols-1 gap-4 {colClasses[props.columns ?? 2] ?? colClasses[2]}">
	{#if props.children}
		{@render renderNode(props.children)}
	{/if}
</div>
