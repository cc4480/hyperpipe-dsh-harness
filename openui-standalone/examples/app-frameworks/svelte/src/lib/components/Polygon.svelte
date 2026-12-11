<script lang="ts">
  let { props }: { props: { points: string; fill?: string; stroke?: string; strokeWidth?: number; opacity?: number } } = $props();
</script>

<polygon points={props.points} fill={props.fill ?? (props.stroke ? "none" : "currentColor")} stroke={props.stroke} stroke-width={props.strokeWidth} opacity={props.opacity} />
