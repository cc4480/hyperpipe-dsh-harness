<script lang="ts">
  type Opt = string | { value: string; label: string; description?: string };
  let { props }: { props: { value: string; options: Opt[]; label?: string; placeholder?: string; rules?: { required?: boolean } } } = $props();
  let value = $state(props.value ?? "");
  const norm = (o: Opt) => (typeof o === "string" ? { value: o, label: o } : o);
</script>

<label class="flex flex-col gap-1 text-sm">
  {#if props.label}
    <span class="font-medium text-zinc-700 dark:text-zinc-200">
      {props.label}{#if props.rules?.required}<span class="text-rose-500"> *</span>{/if}
    </span>
  {/if}
  <select
    bind:value
    class="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-900 dark:border-white/15 dark:bg-zinc-900 dark:text-zinc-100"
  >
    {#if props.placeholder}<option value="">{props.placeholder}</option>{/if}
    {#each props.options as o}
      {@const n = norm(o)}
      <option value={n.value}>{n.label}</option>
    {/each}
  </select>
</label>
