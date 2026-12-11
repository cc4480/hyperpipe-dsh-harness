<script lang="ts">
	import type { Snippet } from "svelte";

	let {
		props,
	}: {
		props: { label?: string; value?: string; delta?: string; tone?: string };
		renderNode: Snippet<[unknown]>;
	} = $props();

	const deltaTones: Record<string, string> = {
		neutral: "text-zinc-500 dark:text-zinc-400",
		success: "text-emerald-600 dark:text-emerald-400",
		warning: "text-amber-600 dark:text-amber-400",
		danger: "text-red-600 dark:text-red-400",
		info: "text-sky-600 dark:text-sky-400",
	};
</script>

<div
	class="rounded-xl border border-zinc-200 bg-white/80 p-4 shadow-sm backdrop-blur dark:border-white/10 dark:bg-zinc-900/60"
>
	<div class="text-xs font-medium tracking-wide text-zinc-500 uppercase dark:text-zinc-400">
		{props.label ?? ""}
	</div>
	<div class="mt-1 text-2xl font-bold text-zinc-900 dark:text-zinc-50">{props.value ?? ""}</div>
	{#if props.delta}
		<div class="mt-0.5 text-xs font-medium {deltaTones[props.tone ?? 'neutral'] ?? deltaTones.neutral}">
			{props.delta}
		</div>
	{/if}
</div>
