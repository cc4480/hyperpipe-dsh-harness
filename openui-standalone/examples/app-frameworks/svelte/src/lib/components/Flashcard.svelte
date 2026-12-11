<script lang="ts">
	import type { Snippet } from "svelte";

	let {
		props,
		renderNode,
	}: {
		props: { front?: unknown; back?: unknown; hint?: string };
		renderNode: Snippet<[unknown]>;
	} = $props();

	let flipped = $state(false);
</script>

<button
	type="button"
	aria-pressed={flipped}
	onclick={() => (flipped = !flipped)}
	class="flashcard block w-full cursor-pointer [perspective:1200px]"
>
	<span class="inner relative block min-h-44 w-full transition-transform duration-500 [transform-style:preserve-3d]" class:flipped>
		<span
			class="face absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-xl border border-zinc-200 bg-white/80 p-5 shadow-sm backdrop-blur [backface-visibility:hidden] dark:border-white/10 dark:bg-zinc-900/60"
			aria-hidden={flipped}
		>
			{#if typeof props.front === "string"}
				<span class="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">{props.front}</span>
			{:else if props.front}
				{@render renderNode(props.front)}
			{/if}
			<span class="text-xs text-zinc-500 dark:text-zinc-400">{props.hint || "Tap to flip"}</span>
		</span>
		<span
			class="face absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-xl border border-zinc-200 bg-white/80 p-5 shadow-sm backdrop-blur [backface-visibility:hidden] [transform:rotateY(180deg)] dark:border-white/10 dark:bg-zinc-900/60"
			aria-hidden={!flipped}
		>
			{#if typeof props.back === "string"}
				<span class="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">{props.back}</span>
			{:else if props.back}
				{@render renderNode(props.back)}
			{/if}
		</span>
	</span>
</button>

<style>
	.inner.flipped {
		transform: rotateY(180deg);
	}
</style>
