<script lang="ts">
	import type { Snippet } from "svelte";

	let {
		props,
	}: {
		props: { tone?: string; title?: string; message?: string };
		renderNode: Snippet<[unknown]>;
	} = $props();

	const tones: Record<string, string> = {
		info: "border-sky-500/25 bg-sky-500/8 text-sky-200 [--oui-accent:#38bdf8]",
		success:
			"border-emerald-500/25 bg-emerald-500/8 text-emerald-200 [--oui-accent:#34d399]",
		warning:
			"border-amber-500/25 bg-amber-500/8 text-amber-200 [--oui-accent:#fbbf24]",
		danger:
			"border-rose-500/25 bg-rose-500/8 text-rose-200 [--oui-accent:#fb7185]",
	};
	const icons: Record<string, string> = {
		info: "M12 9v4m0 4h.01M10.3 3.9 2.4 17a1.6 1.6 0 0 0 1.4 2.4h16.4a1.6 1.6 0 0 0 1.4-2.4L13.7 3.9a1.6 1.6 0 0 0-2.8 0Z",
		success: "M9 12.5 11.2 15l3.9-5.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z",
		warning: "M12 9v4m0 4h.01M10.3 3.9 2.4 17a1.6 1.6 0 0 0 1.4 2.4h16.4a1.6 1.6 0 0 0 1.4-2.4L13.7 3.9a1.6 1.6 0 0 0-2.8 0Z",
		danger: "M12 9v4m0 4h.01M10.3 3.9 2.4 17a1.6 1.6 0 0 0 1.4 2.4h16.4a1.6 1.6 0 0 0 1.4-2.4L13.7 3.9a1.6 1.6 0 0 0-2.8 0Z",
	};
	const key = $derived(props.tone ?? "info");
</script>

<div class="flex items-start gap-2.5 rounded-xl border px-3.5 py-3 {tones[key] ?? tones.info}">
	<svg class="mt-0.5 h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none">
		<path d={icons[key] ?? icons.info} stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" />
	</svg>
	<div class="min-w-0">
		{#if props.title}
			<div class="text-[12.5px] font-semibold">{props.title}</div>
		{/if}
		{#if props.message}
			<p class="text-[12px] leading-relaxed whitespace-pre-wrap {props.title ? 'mt-0.5 opacity-85' : ''}">{props.message}</p>
		{/if}
	</div>
</div>
