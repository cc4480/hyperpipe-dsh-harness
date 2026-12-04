<script lang="ts">
	import type { Snippet } from "svelte";

	let {
		props,
	}: {
		props: { video?: string; title?: string };
		renderNode: Snippet<[unknown]>;
	} = $props();

	// Same id extraction as the repo: bare id, youtu.be, watch?v=, /embed/, /shorts/.
	const YT = /(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/)([\w-]{11})|^([\w-]{11})$/;
	const match = $derived(YT.exec((props.video ?? "").trim()));
	const id = $derived(match?.[1] ?? match?.[2]);
</script>

{#if id}
	<div
		class="aspect-video w-full overflow-hidden rounded-xl border border-zinc-200 bg-black shadow-sm dark:border-white/10"
	>
		<iframe
			class="h-full w-full"
			src="https://www.youtube-nocookie.com/embed/{id}"
			title={props.title || "YouTube video"}
			loading="lazy"
			allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
			referrerpolicy="strict-origin-when-cross-origin"
			sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"
		></iframe>
	</div>
{/if}
