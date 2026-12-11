<script lang="ts">
	import DOMPurify from "dompurify";
	import type { Snippet } from "svelte";

	let {
		props,
	}: {
		props: { html?: string; height?: number; title?: string };
		renderNode: Snippet<[unknown]>;
	} = $props();

	// Sanitized before it reaches {@html}, the same way TextContent sanitizes its
	// markdown output: scripts, event handlers and unsafe URLs are stripped, so
	// model-written markup renders as inert HTML in the page.
	const clean = $derived(DOMPurify.sanitize(props.html ?? ""));
	const height = $derived(
		typeof props.height === "number" && props.height > 0
			? Math.min(2400, Math.max(80, props.height))
			: undefined,
	);
</script>

<div
	class="overflow-hidden rounded-xl border border-zinc-200 bg-white/80 shadow-sm backdrop-blur dark:border-white/10 dark:bg-zinc-900/60"
>
	{#if props.title}
		<div
			class="border-b border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-500 dark:border-white/10 dark:text-zinc-400"
		>
			{props.title}
		</div>
	{/if}
	<div
		class="overflow-auto p-3 text-sm text-zinc-800 dark:text-zinc-200"
		style:height={height ? `${height}px` : undefined}
		role="document"
		aria-label={props.title || "HTML view"}
	>
		{@html clean}
	</div>
</div>
