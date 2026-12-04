<script lang="ts">
	import type { Snippet } from "svelte";

	let {
		props,
		renderNode,
	}: {
		props: { children?: unknown; gap?: number; align?: string };
		renderNode: Snippet<[unknown]>;
	} = $props();

	const ALIGN: Record<string, string> = {
		start: "flex-start",
		center: "center",
		end: "flex-end",
		stretch: "stretch",
	};

	const style = $derived(
		[
			"display:flex",
			"flex-direction:column",
			// Without a gap, blocks are spaced like an article.
			`gap:${props.gap != null ? Math.max(0, props.gap) * 4 : 16}px`,
			props.align ? `align-items:${ALIGN[props.align]}` : undefined,
			props.align === "center" || props.align === "end"
				? `text-align:${props.align}`
				: undefined,
		]
			.filter(Boolean)
			.join(";"),
	);
</script>

<div class="oui-enter" {style}>
	{#if props.children}
		{@render renderNode(props.children)}
	{/if}
</div>
