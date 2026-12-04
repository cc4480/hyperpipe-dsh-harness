<script lang="ts">
	import type { Pack } from "./Sidebar.svelte";

	interface Props {
		packs: Pack[];
		onSend: (text: string) => void;
	}

	let { packs, onSend }: Props = $props();
</script>

<div class="flex flex-col items-center justify-center h-full px-4 py-10">
	<div class="text-center mb-8 max-w-xl">
		<h2 class="text-3xl font-semibold text-zinc-900 dark:text-zinc-100 mb-2">
			What are we building today?
		</h2>
		<p class="text-zinc-500 dark:text-zinc-400">
			Describe a dashboard, a tracker, a report — it renders as a real interface. Pick a
			starting point, or attach a CSV under the message box and it's built from your numbers.
		</p>
	</div>
	<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-w-4xl w-full">
		{#each packs as pack}
			<button
				class="text-left rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-4 py-4 hover:border-violet-300 hover:bg-violet-50 dark:hover:border-violet-800 dark:hover:bg-violet-950/30 transition-colors cursor-pointer"
				onclick={() => onSend(pack.prompt)}
			>
				<div class="text-sm font-semibold text-zinc-800 dark:text-zinc-100">{pack.title}</div>
				<div class="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">{pack.blurb}</div>
			</button>
		{/each}
	</div>
</div>
