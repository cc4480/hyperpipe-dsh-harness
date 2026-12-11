<script lang="ts">
	import type { Snippet } from "svelte";

	let {
		props,
		renderNode,
	}: {
		props: { items?: unknown[]; marker?: string; timeline?: boolean };
		renderNode: Snippet<[unknown]>;
	} = $props();

	type ItemInfo = {
		raw: unknown;
		isNode: boolean;
		custom?: string;
		step: boolean;
	};

	const isStep = (m?: string) => !!m && /^[0-9A-Za-z]{1,2}$/.test(m);

	// An item is a plain string, a ListItem element node (its props carry the
	// marker), or — defensively — a bare props object with a title.
	function info(raw: unknown): ItemInfo {
		if (raw == null || typeof raw === "string") return { raw, isNode: false, step: false };
		if (typeof raw === "object") {
			const o = raw as Record<string, unknown>;
			const p = (o.props ?? o) as Record<string, unknown>;
			const custom = typeof p.marker === "string" && p.marker ? p.marker : undefined;
			const isNode = "type" in o || "typeName" in o || "props" in o;
			return { raw, isNode, custom, step: isStep(custom) };
		}
		return { raw, isNode: false, step: false };
	}

	const items = $derived((props.items ?? []).flat().map(info).filter((i) => i.raw != null));
	const marker = $derived(props.marker ?? "bullet");
	const wide = $derived(items.some((i) => (i.custom?.length ?? 0) > 2));
	const line = $derived(props.timeline === true && (marker !== "none" || wide));
</script>

<svelte:element
	this={marker === "number" ? "ol" : "ul"}
	class="relative flex flex-col {props.timeline ? 'gap-4' : 'gap-1.5'}"
>
	{#if line}
		<div class="absolute top-2 bottom-2 left-[13px] w-px bg-zinc-300 dark:bg-zinc-700" aria-hidden="true"></div>
	{/if}
	{#each items as item, i}
		<li class="relative flex items-start gap-2.5">
			<span
				class="flex shrink-0 items-center justify-center text-sm {wide
					? 'min-w-16 justify-end pr-1 font-mono text-xs'
					: 'w-7'} text-zinc-500 dark:text-zinc-400"
				aria-hidden={!item.custom}
			>
				{#if item.step}
					<span
						class="flex h-6 w-6 items-center justify-center rounded-full border border-zinc-300 bg-white/80 text-xs font-semibold text-zinc-700 dark:border-white/15 dark:bg-zinc-900/70 dark:text-zinc-200"
					>
						{item.custom}
					</span>
				{:else if item.custom}
					{item.custom}
				{:else if marker === "number"}
					<span class="font-mono text-xs">{i + 1}</span>
				{:else if marker === "bullet"}
					<span class="mt-[7px] h-1.5 w-1.5 rounded-full bg-zinc-400 dark:bg-zinc-500"></span>
				{/if}
			</span>
			<div class="min-w-0 flex-1 pt-px">
				{#if typeof item.raw === "string"}
					<span class="text-sm text-zinc-700 dark:text-zinc-200">{item.raw}</span>
				{:else if item.isNode}
					{@render renderNode(item.raw)}
				{:else}
					<span class="text-sm text-zinc-700 dark:text-zinc-200">{String(item.raw)}</span>
				{/if}
			</div>
		</li>
	{/each}
</svelte:element>
