<script lang="ts">
  let { props }: { props: { cx: number; cy: number; r: number; fill?: string; stroke?: string; strokeWidth?: number; opacity?: number } } = $props();
</script>

<circle cx={props.cx} cy={props.cy} r={props.r} fill={props.fill ?? (props.stroke ? "none" : "currentColor")} stroke={props.stroke} stroke-width={props.strokeWidth} opacity={props.opacity} />
