<script lang="ts">
	import type { Snippet } from "svelte";

	let {
		props,
	}: {
		props: { text?: string; url?: string };
		renderNode: Snippet<[unknown]>;
	} = $props();

	// Only absolute http(s) URLs link; anything else renders the text unlinked,
	// mirroring the repo's webUrl check.
	const href = $derived.by(() => {
		try {
			const u = new URL((props.url ?? "").trim());
			return u.protocol === "http:" || u.protocol === "https:" ? u.href : undefined;
		} catch {
			return undefined;
		}
	});
	const fallbackText = $derived.by(() => {
		if (props.text) return props.text;
		if (!href) return props.url ?? "";
		try {
			return new URL(href).hostname;
		} catch {
			return props.url ?? "";
		}
	});
</script>

{#if href}
	<a
		{href}
		target="_blank"
		rel="noopener noreferrer"
		class="inline-flex items-baseline gap-0.5 font-medium text-sky-700 underline decoration-sky-400/60 underline-offset-2 hover:decoration-sky-600 dark:text-sky-300 dark:decoration-sky-300/50 dark:hover:decoration-sky-200"
	>
		{fallbackText}<span aria-hidden="true" class="text-[0.85em]">↗</span>
	</a>
{:else}
	<span>{fallbackText}</span>
{/if}
