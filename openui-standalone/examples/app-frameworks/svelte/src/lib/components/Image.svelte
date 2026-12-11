<script lang="ts">
	import type { Snippet } from "svelte";

	let {
		props,
	}: {
		props: {
			src?: string;
			alt?: string;
			aspectRatio?: number;
			radius?: string | number;
			fit?: string;
		};
		renderNode: Snippet<[unknown]>;
	} = $props();

	let failed = $state(false);

	const ratio = $derived(
		typeof props.aspectRatio === "number" && props.aspectRatio > 0.2 && props.aspectRatio < 5
			? props.aspectRatio
			: 1.5,
	);

	const radiusClass = $derived(
		typeof props.radius === "number"
			? ""
			: {
					sm: "rounded",
					md: "rounded-md",
					lg: "rounded-lg",
					xl: "rounded-xl",
					full: "rounded-full",
				}[props.radius ?? "lg"] ?? "rounded-lg",
	);
	const radiusStyle = $derived(
		typeof props.radius === "number" ? `border-radius: ${props.radius}px` : undefined,
	);
</script>

<figure
	class="relative w-full overflow-hidden bg-zinc-100 dark:bg-zinc-800 {radiusClass}"
	style="aspect-ratio: {ratio}; {radiusStyle ?? ''}"
	role={failed || !props.src ? "img" : undefined}
	aria-label={failed || !props.src ? (props.alt ?? "") : undefined}
>
	{#if props.src && !failed}
		<img
			src={props.src}
			alt={props.alt ?? ""}
			class="h-full w-full {props.fit === 'contain' ? 'object-contain' : 'object-cover'}"
			loading="lazy"
			onerror={() => (failed = true)}
		/>
	{:else}
		<div
			class="flex h-full w-full items-center justify-center text-sm text-zinc-400 dark:text-zinc-500"
		>
			<svg
				xmlns="http://www.w3.org/2000/svg"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="1.5"
				class="h-10 w-10"
				aria-hidden="true"
			>
				<rect x="3" y="3" width="18" height="18" rx="2" />
				<circle cx="9" cy="9" r="2" />
				<path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
			</svg>
		</div>
	{/if}
</figure>
