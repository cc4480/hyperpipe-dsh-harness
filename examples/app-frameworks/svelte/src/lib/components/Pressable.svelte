<script lang="ts">
	import type { Snippet } from "svelte";

	let {
		props,
		renderNode,
	}: {
		props: {
			children?: unknown;
			action?: string;
			selected?: boolean;
			padding?: number;
			background?: string;
			radius?: string | number;
		};
		renderNode: Snippet<[unknown]>;
	} = $props();

	// Local selection only: a press toggles the tile's selected look in place.
	let selected = $state<boolean | undefined>(undefined);
	const isSelected = $derived(selected ?? props.selected ?? false);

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

	const style = $derived(
		[
			typeof props.padding === "number" ? `padding: ${props.padding}px` : undefined,
			props.background ? `background: ${props.background}` : undefined,
			typeof props.radius === "number" ? `border-radius: ${props.radius}px` : undefined,
		]
			.filter(Boolean)
			.join("; ") || undefined,
	);

	function press() {
		selected = !isSelected;
	}
</script>

<div
	role="button"
	tabindex="0"
	aria-pressed={isSelected}
	class="cursor-pointer transition-shadow {radiusClass} {isSelected
		? 'ring-2 ring-zinc-900 ring-offset-1 dark:ring-zinc-100 dark:ring-offset-zinc-900'
		: 'hover:ring-1 hover:ring-zinc-300 dark:hover:ring-zinc-600'}"
	{style}
	onclick={(e) => {
		// Only the tile itself presses; nested controls keep their own clicks.
		const t = (e.target as Element).closest(
			"button, a, input, select, textarea, label, [role=button]",
		);
		if (t === e.currentTarget) press();
	}}
	onkeydown={(e) => {
		if (e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) {
			e.preventDefault();
			press();
		}
	}}
>
	{#if props.children != null}
		{@render renderNode(props.children)}
	{/if}
</div>
