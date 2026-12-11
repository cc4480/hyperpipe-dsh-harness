<script lang="ts">
	import type { Snippet } from "svelte";

	let {
		props,
	}: {
		props: { text?: string; color?: string };
		renderNode: Snippet<[unknown]>;
	} = $props();

	const FG: Record<string, string> = {
		ink: "#e4e4e7",
		muted: "#a1a1aa",
		faint: "#71717a",
		surface: "#fafafa",
		info: "#38bdf8",
		success: "#34d399",
		warning: "#fbbf24",
		danger: "#f87171",
		purple: "#a78bfa",
		pink: "#f472b6",
		chart1: "#38bdf8",
		chart2: "#34d399",
		chart3: "#fbbf24",
		chart4: "#f87171",
		chart5: "#a78bfa",
		chart6: "#f472b6",
	};

	const color = $derived(
		props.color == null
			? undefined
			: (FG[props.color] ??
				(/(url|expression|[;{}<>\\])/i.test(props.color) ? undefined : props.color)),
	);
</script>

<p class="text-xs leading-relaxed text-zinc-500 dark:text-zinc-400" style:color>
	{props.text ?? ""}
</p>
