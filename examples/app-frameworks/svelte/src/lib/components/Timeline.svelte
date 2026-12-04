<script lang="ts">
	import type { Snippet } from "svelte";

	type Ev = { time?: string; title?: string; detail?: string };

	let {
		props,
	}: {
		props: { events?: Ev[] };
		renderNode: Snippet<[unknown]>;
	} = $props();
</script>

<div class="flex flex-col">
	{#each props.events ?? [] as ev, i}
		<div class="relative flex gap-3 pb-4 last:pb-0">
			{#if i < (props.events?.length ?? 0) - 1}
				<div class="absolute top-3.5 left-[5px] h-full w-px bg-zinc-300 dark:bg-zinc-700"></div>
			{/if}
			<div
				class="z-10 mt-1.5 h-[11px] w-[11px] shrink-0 rounded-full border-2 border-sky-500 bg-white dark:bg-zinc-900"
			></div>
			<div class="min-w-0">
				<div class="flex flex-wrap items-baseline gap-x-2">
					{#if ev.time}
						<span class="font-mono text-xs text-zinc-500 dark:text-zinc-400">{ev.time}</span>
					{/if}
					<span class="text-sm font-semibold text-zinc-800 dark:text-zinc-100">{ev.title ?? ""}</span>
				</div>
				{#if ev.detail}
					<p class="mt-0.5 text-sm whitespace-pre-wrap text-zinc-600 dark:text-zinc-400">
						{ev.detail}
					</p>
				{/if}
			</div>
		</div>
	{/each}
</div>
