<script lang="ts">
	import DOMPurify from "dompurify";
	import { marked } from "marked";
	import type { Snippet } from "svelte";

	let {
		props,
	}: {
		props: { text?: string; size?: string; color?: string };
		renderNode: Snippet<[unknown]>;
	} = $props();

	const sizeClass = $derived(
		{
			sm: "text-[15px]",
			md: "text-[17px]",
			lg: "text-xl",
			xl: "text-2xl",
			"2xl": "text-[32px] leading-tight",
			"3xl": "text-[40px] leading-tight",
		}[props.size ?? "md"] ?? "text-[17px]",
	);

	// Title text carries inline markdown (bold, italic, code, links).
	const html = $derived(
		DOMPurify.sanitize(marked.parseInline(props.text ?? "", { async: false })),
	);
	const style = $derived(props.color ? `color: ${props.color}` : undefined);
</script>

<h2
	class="font-semibold tracking-tight break-words text-zinc-900 tabular-nums dark:text-zinc-50 {sizeClass}"
	{style}
>
	{@html html}
</h2>
