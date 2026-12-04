<script lang="ts">
	import type { Snippet } from "svelte";

	let {
		props,
	}: {
		props: { code?: string; language?: string };
		renderNode: Snippet<[unknown]>;
	} = $props();

	let state = $state<"idle" | "copied" | "failed">("idle");
	let timer: ReturnType<typeof setTimeout> | undefined;

	function show(next: typeof state) {
		state = next;
		clearTimeout(timer);
		timer = setTimeout(() => (state = "idle"), 1500);
	}

	async function copy() {
		try {
			await navigator.clipboard.writeText(props.code ?? "");
			show("copied");
		} catch {
			show("failed");
		}
	}

	const TEXT = { idle: "Copy", copied: "Copied", failed: "Couldn't copy" } as const;
</script>

<div class="overflow-hidden rounded-lg border border-zinc-700/60 bg-zinc-950">
	<div class="flex items-center justify-between border-b border-zinc-800 bg-zinc-900 px-3 py-1.5">
		<span class="font-mono text-xs text-zinc-400">{props.language || "code"}</span>
		<button
			class="cursor-pointer rounded px-2 py-0.5 text-xs text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-zinc-200"
			aria-label={state === "idle" ? "Copy code" : TEXT[state]}
			onclick={copy}
		>
			{TEXT[state]}
		</button>
	</div>
	<pre class="overflow-x-auto p-3 font-mono text-[13px] leading-relaxed text-zinc-100"><code
			>{props.code ?? ""}</code
		></pre>
</div>
