<script lang="ts">
  import type { Snippet } from "svelte";
  import DOMPurify from "dompurify";
  let {
    props,
    renderNode,
  }: {
    props: { svg?: string; viewBox?: string; label?: string; width?: number | string; height?: number | string; children?: unknown[] };
    renderNode: Snippet<[unknown]>;
  } = $props();
  const clean = $derived(props.svg ? DOMPurify.sanitize(props.svg, { USE_PROFILES: { svg: true, svgFilters: true } }) : "");
  const dim = (v: number | string | undefined) => (v == null ? undefined : typeof v === "number" ? `${v}px` : v);
</script>

{#if props.svg}
  <div class="text-zinc-800 dark:text-zinc-100" style:width={dim(props.width)} style:height={dim(props.height)} role="img" aria-label={props.label}>
    {@html clean}
  </div>
{:else}
  <svg
    viewBox={props.viewBox ?? "0 0 100 100"}
    class="text-zinc-800 dark:text-zinc-100"
    style:width={dim(props.width) ?? "100%"}
    style:height={dim(props.height)}
    role="img"
    aria-label={props.label}
  >
    {#if props.children}{@render renderNode(props.children)}{/if}
  </svg>
{/if}
