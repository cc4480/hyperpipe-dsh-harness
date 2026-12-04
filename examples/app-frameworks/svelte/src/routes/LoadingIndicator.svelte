<script lang="ts">
</script>

<div class="flex gap-3" aria-label="Building your interface">
	<div
		class="shrink-0 w-7 h-7 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center"
	>
		<span class="text-[10px] font-bold text-white">AI</span>
	</div>
	<div class="flex-1 min-w-0 animate-pulse">
		<div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
			{#each [0, 1, 2, 3] as i}
				<div class="h-20 rounded-xl bg-zinc-200/80 dark:bg-zinc-800/80" style="animation-delay: {i * 120}ms"></div>
			{/each}
		</div>
		<div class="mt-3 h-44 rounded-xl bg-zinc-200/80 dark:bg-zinc-800/80"></div>
		<div class="mt-3 grid grid-cols-3 gap-3">
			<div class="h-16 rounded-xl bg-zinc-200/70 dark:bg-zinc-800/70"></div>
			<div class="h-16 rounded-xl bg-zinc-200/70 dark:bg-zinc-800/70"></div>
			<div class="h-16 rounded-xl bg-zinc-200/70 dark:bg-zinc-800/70"></div>
		</div>
	</div>
</div>
