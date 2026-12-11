<script lang="ts">
  let { props }: { props: { value: string; label?: string; placeholder?: string; rows?: number; rules?: { required?: boolean } } } = $props();
  let value = $state(props.value ?? "");
  const rows = Math.min(20, Math.max(2, props.rows ?? 3));
</script>

<label class="flex flex-col gap-1 text-sm">
  {#if props.label}
    <span class="font-medium text-zinc-700 dark:text-zinc-200">
      {props.label}{#if props.rules?.required}<span class="text-rose-500"> *</span>{/if}
    </span>
  {/if}
  <textarea
    bind:value
    {rows}
    placeholder={props.placeholder}
    class="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-900 placeholder-zinc-400 dark:border-white/15 dark:bg-zinc-900 dark:text-zinc-100"
  ></textarea>
</label>
