<script lang="ts">
	import type { Snippet } from "svelte";

	let {
		props,
	}: {
		props: { when?: boolean };
		renderNode: Snippet<[unknown]>;
	} = $props();

	const COLORS = ["#38bdf8", "#34d399", "#fbbf24", "#f87171", "#a78bfa", "#f472b6"];

	let burst = $state(0);
	let prev = $state<boolean | undefined>(undefined);

	$effect(() => {
		const now = props.when === true;
		if (prev === false && now) burst += 1;
		prev = now;
	});

	$effect(() => {
		if (!burst) return;
		const t = setTimeout(() => (burst = 0), 2300);
		return () => clearTimeout(t);
	});
</script>

{#if burst}
	<div class="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden="true">
		{#each Array.from({ length: 70 }, (_, i) => i) as i}
			<i
				class="confetti-piece"
				style="left:{(i * 37) % 100}%;background:{COLORS[i % COLORS.length]};animation-delay:{(i % 10) * 40}ms;animation-duration:{1200 + ((i * 53) % 900)}ms;--drift:{((i * 71) % 200) - 100}px;--spin:{(i * 97) % 720}deg"
			></i>
		{/each}
	</div>
{/if}

<style>
	.confetti-piece {
		position: absolute;
		top: -12px;
		width: 8px;
		height: 12px;
		border-radius: 2px;
		animation-name: confetti-fall;
		animation-timing-function: cubic-bezier(0.2, 0.6, 0.4, 1);
		animation-fill-mode: forwards;
	}
	@keyframes confetti-fall {
		to {
			transform: translate(var(--drift), 105vh) rotate(var(--spin));
			opacity: 0.7;
		}
	}
</style>
