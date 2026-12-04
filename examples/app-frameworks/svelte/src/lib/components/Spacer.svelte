<script lang="ts">
	import type { Snippet } from "svelte";

	let {
		props,
	}: { props: Record<string, never>; renderNode: Snippet<[unknown]> } = $props();
</script>

<!-- Fills the free space in a Row. -->
<div class="flex-1" aria-hidden="true"></div>
