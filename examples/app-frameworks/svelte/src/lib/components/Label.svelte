<script lang="ts">
  let { props }: { props: { text: string } } = $props();
</script>

<span class="text-sm font-medium text-zinc-700 dark:text-zinc-200">{props.text}</span>
