<script lang="ts">
  let { props }: { props: { label?: string; defaultOn?: boolean; options?: { value: string; label?: string }[] } } = $props();
  let choice = $state(props.defaultOn ? (props.options?.[0]?.value ?? "on") : "off");
</script>

<div class="flex items-center gap-2 text-sm">
  <span class="text-zinc-500 dark:text-zinc-400">Compare</span>
  {#if props.options && props.options.length > 0}
    <select
      bind:value={choice}
      class="rounded-lg border border-zinc-300 bg-white px-2 py-1 text-zinc-800 dark:border-white/15 dark:bg-zinc-900 dark:text-zinc-100"
    >
      <option value="off">None</option>
      {#each props.options as o}
        <option value={o.value}>{o.label ?? o.value}</option>
      {/each}
    </select>
  {:else}
    <button
      type="button"
      role="switch"
      aria-checked={choice !== "off"}
      onclick={() => (choice = choice === "off" ? "on" : "off")}
      class="rounded-full px-3 py-1 text-xs font-medium transition-colors {choice !== 'off'
        ? 'bg-sky-600 text-white'
        : 'bg-zinc-200 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300'}"
    >
      {props.label ?? "Previous period"}
    </button>
  {/if}
</div>
