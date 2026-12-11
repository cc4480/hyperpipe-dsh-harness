<script lang="ts">
	import DOMPurify from "dompurify";
	import { marked } from "marked";
	import type { Snippet } from "svelte";

	let {
		props,
		renderNode,
	}: {
		props: {
			text?: unknown;
			size?: string;
			color?: string;
			weight?: string;
			italic?: boolean;
			lineThrough?: boolean;
			tabularNums?: boolean;
			maxLines?: number;
		};
		renderNode: Snippet<[unknown]>;
	} = $props();

	const sizeClass = $derived(
		{ xs: "text-xs", sm: "text-sm", md: "text-base", lg: "text-lg" }[
			props.size ?? "md"
		] ?? "text-base",
	);
	const weightClass = $derived(
		{ normal: "font-normal", medium: "font-medium", semibold: "font-semibold" }[
			props.weight ?? "normal"
		] ?? "font-normal",
	);

	const parts = $derived(
		Array.isArray(props.text) ? (props.text as unknown[]).flat() : null,
	);
	const isNode = (p: unknown) => typeof p !== "string" && typeof p !== "number";
	const inlineHtml = (p: unknown) =>
		DOMPurify.sanitize(marked.parseInline(String(p ?? ""), { async: false }));

	const style = $derived(
		[
			props.color ? `color: ${props.color}` : undefined,
			typeof props.maxLines === "number"
				? `display: -webkit-box; -webkit-box-orient: vertical; overflow: hidden; -webkit-line-clamp: ${props.maxLines}`
				: undefined,
		]
			.filter(Boolean)
			.join("; ") || undefined,
	);
</script>

<p
	class="leading-relaxed whitespace-pre-line text-zinc-700 dark:text-zinc-300 {sizeClass} {weightClass} {props.italic
		? 'italic'
		: ''} {props.lineThrough ? 'line-through' : ''} {props.tabularNums
		? 'tabular-nums'
		: ''}"
	{style}
>
	{#if parts}
		{#each parts as part}
			{#if isNode(part)}
				<span class="mx-px inline-flex align-[-0.15em]">{@render renderNode(part)}</span>
			{:else}
				{@html inlineHtml(part)}
			{/if}
		{/each}
	{:else}
		{@html inlineHtml(props.text)}
	{/if}
</p>
