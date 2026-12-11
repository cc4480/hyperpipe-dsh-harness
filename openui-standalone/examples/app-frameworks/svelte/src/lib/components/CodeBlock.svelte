<script lang="ts">
	import type { Snippet } from "svelte";

	let {
		props,
	}: {
		props: { code?: string; language?: string; title?: string };
		renderNode: Snippet<[unknown]>;
	} = $props();

	let copied = $state(false);

	async function copy() {
		try {
			await navigator.clipboard.writeText(props.code ?? "");
			copied = true;
			setTimeout(() => (copied = false), 1500);
		} catch {
			/* clipboard unavailable */
		}
	}
</script>

<div class="overflow-hidden rounded-lg border border-zinc-700/60 bg-zinc-950">
	<div
		class="flex items-center justify-between border-b border-zinc-800 bg-zinc-900 px-3 py-1.5"
	>
		<span class="font-mono text-xs text-zinc-400">
			{props.title ?? props.language ?? "code"}
		</span>
		<button
			class="cursor-pointer rounded px-2 py-0.5 text-xs text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-zinc-200"
			onclick={copy}
		>
			{copied ? "Copied" : "Copy"}
		</button>
	</div>
	<pre class="overflow-x-auto p-3 font-mono text-[13px] leading-relaxed text-zinc-100"><code
			>{props.code ?? ""}</code
		></pre>
</div>
