<script lang="ts">
  let { props }: { props: { d: string; fill?: string; stroke?: string; strokeWidth?: number; opacity?: number } } = $props();
</script>

<path d={props.d} fill={props.fill ?? (props.stroke ? "none" : "currentColor")} stroke={props.stroke} stroke-width={props.strokeWidth} opacity={props.opacity} />
