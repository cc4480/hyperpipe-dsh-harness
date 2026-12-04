<script lang="ts">
	interface Props {
		parts: any[];
	}

	let { parts }: Props = $props();

	// An attached data file rides inside the message text; show the ask and a
	// chip for the attachment instead of dumping the whole file in the bubble.
	function splitData(text: string): { head: string; chip: string | null } {
		const idx = text.indexOf("\n[Attached data:");
		if (idx < 0) return { head: text, chip: null };
		const end = text.indexOf("]", idx);
		const chip = end > idx ? text.slice(idx + 2, end) : "Attached data";
		return { head: text.slice(0, idx).trim(), chip };
	}
</script>

<div class="flex justify-end">
	<div class="oui-user-bubble">
		{#each parts as part}
			{#if part.type === "text"}
				{@const d = splitData(part.text)}
				{#if d.head}
					<p class="whitespace-pre-wrap text-[13.5px] leading-relaxed">{d.head}</p>
				{/if}
				{#if d.chip}
					<div class="oui-user-chip">
						<svg class="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M9 12h6m-6 4h6M9 8h1m4-5H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8l-5-5z"
							/>
						</svg>
						<span class="truncate">{d.chip}</span>
					</div>
				{/if}
			{/if}
		{/each}
	</div>
</div>
