<script lang="ts">
	import type { Snippet } from "svelte";

	let {
		props,
	}: {
		props: { label?: string; percent?: number; tone?: string };
		renderNode: Snippet<[unknown]>;
	} = $props();

	const bars: Record<string, string> = {
		neutral: "from-zinc-400 to-zinc-300",
		success: "from-emerald-500 to-teal-400",
		warning: "from-amber-500 to-yellow-400",
		danger: "from-rose-500 to-red-400",
		info: "from-violet-500 to-cyan-400",
	};

	const pct = $derived(Math.max(0, Math.min(100, props.percent ?? 0)));
</script>

<div>
	<div class="mb-1 flex items-baseline justify-between text-[12px]">
		<span class="text-zinc-300">{props.label ?? ""}</span>
		<span class="font-mono text-[11px] text-zinc-500">{pct}%</span>
	</div>
	<div class="h-2 overflow-hidden rounded-full bg-white/[0.06]">
		<div
			class="h-full rounded-full bg-gradient-to-r transition-all duration-500 {bars[props.tone ?? 'info'] ?? bars.info}"
			style="width: {pct}%"
		></div>
	</div>
</div>
