<script lang="ts">
	import type { Snippet } from "svelte";

	// Data-carrier component: in the repo this renders null (component: () => null).
	// A Reference is consumed by its parent chart (Bars, TimeSeries), whose Svelte
	// ports take references as flattened plain-object props ({label, value, axis}).
	let {
		props,
	}: {
		props: { label: string; value: number; axis?: string };
		renderNode: Snippet<[unknown]>;
	} = $props();
</script>

<!-- Reference renders nothing on its own. -->
