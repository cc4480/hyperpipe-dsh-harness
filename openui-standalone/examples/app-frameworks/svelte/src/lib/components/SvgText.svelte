<script lang="ts">
  let { props }: { props: { text: string; x: number; y: number; size?: number; anchor?: "start" | "middle" | "end"; weight?: "normal" | "medium" | "semibold"; fill?: string; opacity?: number } } = $props();
  const weights = { normal: 400, medium: 500, semibold: 600 } as const;
</script>

<text x={props.x} y={props.y} font-size={props.size ?? 12} text-anchor={props.anchor ?? "start"} font-weight={weights[props.weight ?? "normal"]} fill={props.fill ?? "currentColor"} opacity={props.opacity}>{props.text}</text>
