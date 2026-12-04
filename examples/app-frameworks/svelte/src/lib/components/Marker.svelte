<script lang="ts">
	import type { Snippet } from "svelte";

	// Data-carrier component: in the repo this renders null (component: () => null).
	// A Marker is consumed by TimeSeries, whose Svelte port takes markers as
	// flattened plain-object props ({label, at}).
	let {
		props,
	}: {
		props: { label: string; at: string };
		renderNode: Snippet<[unknown]>;
	} = $props();
</script>

<!-- Marker renders nothing on its own. -->
