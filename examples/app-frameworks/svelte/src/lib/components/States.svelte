<script lang="ts">
	let { props }: { props: { states?: (string | null)[] } } = $props();

	const dots: Record<string, string> = {
		good: "bg-emerald-500",
		warning: "bg-amber-500",
		bad: "bg-red-500",
	};
</script>

<div class="flex flex-wrap items-center gap-1 py-1" title="Status per period">
	{#each props.states ?? [] as s}
		<span
			class="h-2.5 w-2.5 rounded-full {s ? (dots[s] ?? 'bg-zinc-300 dark:bg-zinc-700') : 'bg-zinc-300 dark:bg-zinc-700'}"
		></span>
	{/each}
</div>
