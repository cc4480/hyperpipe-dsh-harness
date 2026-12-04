<script lang="ts">
	import type { Snippet } from "svelte";

	let {
		props,
	}: {
		props: { tone?: string; title?: string; message?: string };
		renderNode: Snippet<[unknown]>;
	} = $props();

	const tones: Record<string, string> = {
		info: "border-sky-300 bg-sky-50 text-sky-900 dark:border-sky-800 dark:bg-sky-950/50 dark:text-sky-200",
		success:
			"border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200",
		warning:
			"border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200",
		danger:
			"border-red-300 bg-red-50 text-red-900 dark:border-red-800 dark:bg-red-950/50 dark:text-red-200",
	};
</script>

<div class="rounded-lg border px-3.5 py-3 {tones[props.tone ?? 'info'] ?? tones.info}">
	{#if props.title}
		<div class="text-sm font-semibold">{props.title}</div>
	{/if}
	{#if props.message}
		<p class="text-sm whitespace-pre-wrap {props.title ? 'mt-0.5' : ''}">{props.message}</p>
	{/if}
</div>
