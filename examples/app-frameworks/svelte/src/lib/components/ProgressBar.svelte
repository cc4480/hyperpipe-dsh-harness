<script lang="ts">
	import type { Snippet } from "svelte";

	let {
		props,
	}: {
		props: { label?: string; percent?: number; tone?: string };
		renderNode: Snippet<[unknown]>;
	} = $props();

	const bars: Record<string, string> = {
		neutral: "bg-zinc-500 dark:bg-zinc-400",
		success: "bg-emerald-500",
		warning: "bg-amber-500",
		danger: "bg-red-500",
		info: "bg-sky-500",
	};

	const pct = $derived(Math.max(0, Math.min(100, props.percent ?? 0)));
</script>

<div>
	<div class="mb-1 flex items-baseline justify-between text-sm">
		<span class="text-zinc-700 dark:text-zinc-300">{props.label ?? ""}</span>
		<span class="font-mono text-xs text-zinc-500 dark:text-zinc-400">{pct}%</span>
	</div>
	<div class="h-2 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
		<div
			class="h-full rounded-full transition-all duration-500 {bars[props.tone ?? 'info'] ?? bars.info}"
			style="width: {pct}%"
		></div>
	</div>
</div>
