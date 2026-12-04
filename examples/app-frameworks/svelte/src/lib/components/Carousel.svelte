<script lang="ts">
	import type { Snippet } from "svelte";

	let {
		props,
		renderNode,
	}: {
		props: { children?: unknown; itemWidth?: number; gap?: number };
		renderNode: Snippet<[unknown]>;
	} = $props();

	let track = $state<HTMLDivElement>();
	const width = $derived(Math.min(640, Math.max(80, props.itemWidth ?? 240)));
	const gapPx = $derived(props.gap != null ? Math.max(0, props.gap) * 4 : 12);

	function scrollBy(dir: number) {
		track?.scrollBy({ left: dir * (width + gapPx), behavior: "smooth" });
	}
</script>

<div class="group relative">
	<div
		bind:this={track}
		class="carousel-track flex snap-x snap-mandatory overflow-x-auto scroll-smooth pb-1"
		style="gap:{gapPx}px;--item-w:{width}px"
	>
		{#if props.children}
			{@render renderNode(props.children)}
		{/if}
	</div>
	<button
		type="button"
		aria-label="Previous"
		onclick={() => scrollBy(-1)}
		class="absolute top-1/2 left-1 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-zinc-300 bg-white/85 text-lg text-zinc-700 opacity-0 shadow backdrop-blur transition-opacity group-hover:opacity-100 dark:border-white/15 dark:bg-zinc-900/80 dark:text-zinc-200"
	>
		‹
	</button>
	<button
		type="button"
		aria-label="Next"
		onclick={() => scrollBy(1)}
		class="absolute top-1/2 right-1 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-zinc-300 bg-white/85 text-lg text-zinc-700 opacity-0 shadow backdrop-blur transition-opacity group-hover:opacity-100 dark:border-white/15 dark:bg-zinc-900/80 dark:text-zinc-200"
	>
		›
	</button>
</div>

<style>
	.carousel-track > :global(*) {
		flex: 0 0 var(--item-w);
		scroll-snap-align: start;
		min-width: 0;
	}
</style>
