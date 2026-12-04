<script lang="ts">
	import type { Snippet } from "svelte";

	let {
		props,
		renderNode,
	}: {
		props: {
			children?: unknown;
			gap?: number;
			align?: string;
			justify?: string;
			wrap?: boolean;
		};
		renderNode: Snippet<[unknown]>;
	} = $props();

	const alignClass = $derived(
		{
			start: "items-start",
			center: "items-center",
			end: "items-end",
			stretch: "items-stretch",
		}[props.align ?? "center"] ?? "items-center",
	);
	const justifyClass = $derived(
		{
			start: "justify-start",
			center: "justify-center",
			end: "justify-end",
			between: "justify-between",
		}[props.justify ?? "start"] ?? "justify-start",
	);
	// gap is in 4px steps, as in the repo's flexStyle.
	const gapStyle = $derived(
		typeof props.gap === "number" ? `gap: ${Math.max(0, props.gap) * 4}px` : undefined,
	);
</script>

<div
	class="flex {alignClass} {justifyClass} {props.wrap ? 'flex-wrap' : ''}"
	style={gapStyle}
>
	{#if props.children != null}
		{@render renderNode(props.children)}
	{/if}
</div>
