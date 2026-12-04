<script lang="ts">
  import type { Snippet } from "svelte";
  let { props, renderNode }: { props: { transform?: string; opacity?: number; children: unknown[] }; renderNode: Snippet<[unknown]> } = $props();
</script>

<g transform={props.transform} opacity={props.opacity}>
  {@render renderNode(props.children)}
</g>
