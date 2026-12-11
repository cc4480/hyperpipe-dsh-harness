<script lang="ts">
	interface Props {
		modelLabel?: string;
	}
	let { modelLabel }: Props = $props();
</script>

<div class="flex gap-3" aria-label="Building your interface" aria-live="polite">
	<div class="oui-avatar shrink-0" aria-hidden="true">
		<svg viewBox="0 0 24 24" fill="none" class="h-3.5 w-3.5 animate-pulse text-violet-200">
			<path d="M12 3v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2.1 2.1m8.6 8.6 2.1 2.1m0-12.8-2.1 2.1m-8.6 8.6-2.1 2.1" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
			<circle cx="12" cy="12" r="3.2" stroke="currentColor" stroke-width="1.6" />
		</svg>
	</div>
	<div class="min-w-0 flex-1">
		<div class="mb-2 flex items-center gap-2">
			<span class="text-[11px] font-medium text-zinc-400">Composing your interface</span>
			{#if modelLabel}<span class="text-[10px] text-zinc-600">· {modelLabel}</span>{/if}
			<span class="oui-typing"><span></span><span></span><span></span></span>
		</div>
		<div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
			{#each [0, 1, 2, 3] as i}
				<div class="oui-skeleton h-[74px]" style="animation-delay: {i * 120}ms"></div>
			{/each}
		</div>
		<div class="oui-skeleton mt-3 h-44"></div>
		<div class="mt-3 grid grid-cols-3 gap-3">
			<div class="oui-skeleton h-16"></div>
			<div class="oui-skeleton h-16"></div>
			<div class="oui-skeleton h-16"></div>
		</div>
	</div>
</div>
