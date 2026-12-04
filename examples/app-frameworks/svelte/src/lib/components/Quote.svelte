<script lang="ts">
	import DOMPurify from "dompurify";
	import { marked } from "marked";
	import type { Snippet } from "svelte";

	let {
		props,
	}: { props: { text?: string; cite?: string }; renderNode: Snippet<[unknown]> } =
		$props();

	// Quote text and cite carry inline markdown only (bold, italic, code, links).
	const textHtml = $derived(
		DOMPurify.sanitize(marked.parseInline(props.text ?? "", { async: false })),
	);
	const citeHtml = $derived(
		props.cite
			? DOMPurify.sanitize(marked.parseInline(props.cite, { async: false }))
			: undefined,
	);
</script>

<blockquote
	class="border-l-[3px] border-zinc-300 py-0.5 pl-4 dark:border-zinc-600"
>
	<p class="text-[15px] leading-relaxed text-zinc-800 italic dark:text-zinc-100">
		{@html textHtml}
	</p>
	{#if citeHtml}
		<cite class="mt-1.5 block text-sm text-zinc-500 not-italic dark:text-zinc-400">
			— {@html citeHtml}
		</cite>
	{/if}
</blockquote>
