<script lang="ts">
	import type { Snippet } from "svelte";

	let {
		props,
		renderNode,
	}: {
		props: { label?: string; required?: boolean; error?: string; children?: unknown };
		renderNode: Snippet<[unknown]>;
	} = $props();
</script>

{#if !props.label && !props.error}
	{#if props.children}
		{@render renderNode(props.children)}
	{/if}
{:else}
	<label class="flex flex-col gap-1.5">
		{#if props.label}
			<span class="text-sm font-medium text-zinc-700 dark:text-zinc-200">
				{props.label}{#if props.required}<span class="text-red-500" aria-hidden="true"> *</span>{/if}
			</span>
		{/if}
		{#if props.children}
			{@render renderNode(props.children)}
		{/if}
		{#if props.error}
			<span class="flex items-center gap-1 text-xs text-red-600 dark:text-red-400" role="alert">
				⚠ {props.error}
			</span>
		{/if}
	</label>
{/if}
