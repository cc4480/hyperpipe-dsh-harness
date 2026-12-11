<script lang="ts">
  let { props }: { props: { value: string; label?: string; min?: string; max?: string; rules?: { required?: boolean } } } = $props();
  let value = $state(props.value ?? "");
</script>

<label class="flex flex-col gap-1 text-sm">
  {#if props.label}
    <span class="font-medium text-zinc-700 dark:text-zinc-200">
      {props.label}{#if props.rules?.required}<span class="text-rose-500"> *</span>{/if}
    </span>
  {/if}
  <input
    type="date"
    bind:value
    min={props.min}
    max={props.max}
    class="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-900 dark:border-white/15 dark:bg-zinc-900 dark:text-zinc-100 [color-scheme:light] dark:[color-scheme:dark]"
  />
</label>
