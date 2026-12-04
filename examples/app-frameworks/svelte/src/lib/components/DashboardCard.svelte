<script lang="ts">
	import type { Snippet } from "svelte";

	let {
		props,
		renderNode,
	}: {
		props: {
			title?: string;
			content?: unknown;
			width?: string;
			subtitle?: string;
			controls?: unknown;
		};
		renderNode: Snippet<[unknown]>;
	} = $props();

	// Widths are spans on Row's 12-column grid; on its own a card takes the full row.
	const spans: Record<string, string> = {
		quarter: "col-span-full sm:col-span-3",
		third: "col-span-full sm:col-span-4",
		half: "col-span-full sm:col-span-6",
		"two-thirds": "col-span-full sm:col-span-8",
		"three-quarters": "col-span-full sm:col-span-9",
		full: "col-span-full",
	};
</script>

<div
	data-spot
	class="oui-card flex h-full min-w-0 flex-col rounded-xl border border-zinc-200 bg-white/80 p-4 backdrop-blur dark:border-white/10 dark:bg-zinc-900/60 {spans[
		props.width ?? 'half'
	] ?? spans.half}"
>
	<div class="mb-2 flex items-start justify-between gap-3">
		<div class="min-w-0">
			{#if props.title}
				<h3 class="text-base font-semibold text-zinc-900 dark:text-zinc-100">{props.title}</h3>
			{/if}
			{#if props.subtitle}
				<div class="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">{props.subtitle}</div>
			{/if}
		</div>
		{#if props.controls}
			<div class="flex shrink-0 flex-wrap items-center gap-2">
				{@render renderNode(props.controls)}
			</div>
		{/if}
	</div>
	{#if props.content}
		<div class="flex min-h-0 min-w-0 flex-1 flex-col gap-2">
			{@render renderNode(props.content)}
		</div>
	{/if}
</div>
