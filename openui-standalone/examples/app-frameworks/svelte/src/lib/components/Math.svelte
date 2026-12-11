<script lang="ts">
	import type { Snippet } from "svelte";

	let {
		props,
	}: { props: { tex?: string; inline?: boolean }; renderNode: Snippet<[unknown]> } =
		$props();
</script>

{#if props.inline}
	<span class="font-serif text-[1.05em] text-zinc-800 italic dark:text-zinc-100"
		>{props.tex ?? ""}</span
	>
{:else}
	<div
		class="overflow-x-auto rounded-xl border border-zinc-200 bg-white/80 px-4 py-3 text-center shadow-sm backdrop-blur dark:border-white/10 dark:bg-zinc-900/60"
	>
		<span class="font-serif text-lg text-zinc-900 italic dark:text-zinc-50"
			>{props.tex ?? ""}</span
		>
	</div>
{/if}
