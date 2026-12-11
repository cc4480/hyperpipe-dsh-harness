<script lang="ts">
	import type { Snippet } from "svelte";

	// Data-carrier component: in the repo this renders null (component: () => null).
	// A Series is consumed by its parent chart (Bars, TimeSeries, SmallMultiples),
	// whose Svelte ports take the same fields as flattened plain-object props.
	let {
		props,
	}: {
		props: {
			name: string;
			values: (number | null)[];
			previous?: (number | null)[];
			mark?: string;
			lows?: (number | null)[];
			highs?: (number | null)[];
		};
		renderNode: Snippet<[unknown]>;
	} = $props();
</script>

<!-- Series renders nothing on its own. -->
