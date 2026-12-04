<script lang="ts">
	let { props }: { props: { target?: number } } = $props();

	// In the repo, Progress is a Kpi chart fragment: it only carries the target,
	// and the Kpi tile (which owns the value) draws the bar. Emitted on its own,
	// it renders as a small target marker.
	const label = $derived(
		props.target === undefined
			? "—"
			: props.target.toLocaleString("en-US", { maximumFractionDigits: 2 }),
	);
</script>

<div
	class="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white/80 px-3 py-1 text-xs text-zinc-600 backdrop-blur dark:border-white/10 dark:bg-zinc-900/60 dark:text-zinc-300"
>
	<span class="font-medium tracking-wide uppercase">Target</span>
	<span class="font-semibold text-zinc-900 dark:text-zinc-50">{label}</span>
</div>
