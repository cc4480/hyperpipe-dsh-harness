<script lang="ts">
	import { Renderer, type ActionEvent } from "@openuidev/svelte-lang";
	import type { Library } from "@openuidev/svelte-lang";
	import ProvenancePanel from "./ProvenancePanel.svelte";

	interface Props {
		parts: any[];
		library: Library;
		isStreaming: boolean;
		onAction: (event: ActionEvent) => void;
		modelLabel?: string;
	}

	let { parts, library, isStreaming, onAction, modelLabel }: Props = $props();

	function getTextContent(parts: any[]): string {
		return parts
			.filter((p: any) => p.type === "text")
			.map((p: any) => p.text)
			.join("");
	}

	function isToolPart(part: any): boolean {
		return part.type?.startsWith("tool-") || part.type === "dynamic-tool";
	}

	function getToolName(part: any): string {
		if (part.type === "dynamic-tool" && "toolName" in part) return part.toolName;
		return part.type?.replace(/^tool-/, "") ?? "";
	}

	const textContent = $derived(getTextContent(parts));
	const toolParts = $derived(parts.filter(isToolPart));
</script>

<div class="flex gap-3">
	<div class="oui-avatar shrink-0" aria-hidden="true">
		<svg viewBox="0 0 24 24" fill="none" class="h-3.5 w-3.5 text-violet-200">
			<path d="M12 3v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2.1 2.1m8.6 8.6 2.1 2.1m0-12.8-2.1 2.1m-8.6 8.6-2.1 2.1" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
			<circle cx="12" cy="12" r="3.2" stroke="currentColor" stroke-width="1.6" />
		</svg>
	</div>
	<div class="min-w-0 flex-1">
		<div class="mb-1.5 flex items-center gap-2">
			<span class="text-[11px] font-medium text-zinc-400">OpenUI</span>
			{#if modelLabel}
				<span class="text-[10px] text-zinc-600">· {modelLabel}</span>
			{/if}
			{#if isStreaming}
				<span class="oui-typing" aria-label="Generating">
					<span></span><span></span><span></span>
				</span>
			{/if}
		</div>
		<div class="space-y-2" class:oui-live={isStreaming}>
			{#each toolParts as tp}
				{@const state = (tp as any).state}
				{@const done = state === "output-available"}
				<div class="oui-tool-chip">
					{#if done}
						<svg class="h-3.5 w-3.5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" />
						</svg>
					{:else}
						<span class="h-3.5 w-3.5 animate-spin rounded-full border-2 border-zinc-600 border-t-transparent"></span>
					{/if}
					<span class="font-medium text-zinc-300">{getToolName(tp)}</span>
					<span class="text-zinc-600">{done ? "done" : "running"}</span>
				</div>
			{/each}
			{#if textContent}
				<Renderer response={textContent} {library} {isStreaming} {onAction} />
			{/if}
			{#each parts.filter((p: any) => p.type === "data-provenance") as pp}
				<ProvenancePanel data={pp.data} />
			{/each}
		</div>
	</div>
</div>
