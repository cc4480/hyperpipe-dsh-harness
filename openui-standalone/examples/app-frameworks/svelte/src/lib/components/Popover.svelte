<script lang="ts">
	import type { Snippet } from "svelte";

	let {
		props,
		renderNode,
	}: {
		props: { trigger?: unknown; content?: unknown };
		renderNode: Snippet<[unknown]>;
	} = $props();

	let open = $state(false);
</script>

<svelte:window
	onclick={(e) => {
		if (open && !(e.target as Element).closest("[data-popover]")) open = false;
	}}
/>

<span class="relative inline-block" data-popover>
	<button
		type="button"
		class="inline-flex cursor-pointer items-center gap-1 rounded-md px-1 py-0.5 text-inherit underline decoration-dotted underline-offset-4 transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-800"
		aria-expanded={open}
		onclick={() => (open = !open)}
	>
		{#if typeof props.trigger === "string" || typeof props.trigger === "number"}
			{props.trigger}
		{:else if props.trigger != null}
			{@render renderNode(props.trigger)}
		{/if}
	</button>
	{#if open}
		<div
			class="absolute top-full left-0 z-50 mt-2 w-64 rounded-xl border border-zinc-200 bg-white/90 p-3 text-sm shadow-lg backdrop-blur dark:border-white/10 dark:bg-zinc-900/80 dark:shadow-black/40"
			role="dialog"
		>
			{#if typeof props.content === "string" || typeof props.content === "number"}
				<p class="whitespace-pre-line text-zinc-700 dark:text-zinc-300">{props.content}</p>
			{:else if props.content != null}
				{@render renderNode(props.content)}
			{/if}
		</div>
	{/if}
</span>
