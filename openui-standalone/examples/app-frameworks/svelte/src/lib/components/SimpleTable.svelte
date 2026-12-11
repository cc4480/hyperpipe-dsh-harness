<script lang="ts">
  import type { Snippet } from "svelte";
  let { props, renderNode }: { props: { columns: string[]; rows: unknown[][] }; renderNode: Snippet<[unknown]> } = $props();
  const isNode = (c: unknown) => c != null && typeof c === "object" && !Array.isArray(c);
  const numericCol = (i: number) =>
    props.rows.length > 0 && props.rows.every((r) => r[i] == null || typeof r[i] === "number");
</script>

<div class="overflow-x-auto rounded-xl border border-zinc-200 bg-white/80 shadow-sm backdrop-blur dark:border-white/10 dark:bg-zinc-900/60">
  <table class="w-full text-sm">
    <thead>
      <tr class="border-b border-zinc-200 dark:border-white/10">
        {#each props.columns as col, i}
          <th class="px-3 py-2 font-semibold text-zinc-600 dark:text-zinc-300 {numericCol(i) ? 'text-right' : 'text-left'}">{col}</th>
        {/each}
      </tr>
    </thead>
    <tbody>
      {#each props.rows as row}
        <tr class="border-b border-zinc-100 last:border-0 dark:border-white/5">
          {#each props.columns as _, i}
            <td class="px-3 py-2 text-zinc-800 dark:text-zinc-100 {numericCol(i) ? 'text-right tabular-nums' : ''}">
              {#if isNode(row[i])}
                {@render renderNode(row[i])}
              {:else}
                {row[i] ?? ""}
              {/if}
            </td>
          {/each}
        </tr>
      {/each}
    </tbody>
  </table>
</div>
