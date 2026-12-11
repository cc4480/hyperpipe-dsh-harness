<script lang="ts">
	import type { Snippet } from "svelte";

	let {
		props,
		renderNode,
	}: {
		props: {
			children?: unknown;
			direction?: string;
			gap?: number;
			padding?: number;
			background?: string;
			radius?: string | number;
			border?: boolean;
			width?: number | string;
			height?: number | string;
			flex?: number;
			align?: string;
			justify?: string;
			wrap?: boolean;
		};
		renderNode: Snippet<[unknown]>;
	} = $props();

	const FG: Record<string, string> = {
		ink: "#27272a",
		muted: "#52525b",
		faint: "#a1a1aa",
		surface: "#ffffff",
		info: "#0284c7",
		success: "#059669",
		warning: "#d97706",
		danger: "#dc2626",
		purple: "#7c3aed",
		pink: "#db2777",
		chart1: "#0284c7",
		chart2: "#059669",
		chart3: "#d97706",
		chart4: "#dc2626",
		chart5: "#7c3aed",
		chart6: "#db2777",
	};
	const BG_SOFT: Record<string, string> = {
		info: "rgb(14 165 233 / 0.14)",
		success: "rgb(16 185 129 / 0.14)",
		warning: "rgb(245 158 11 / 0.16)",
		danger: "rgb(239 68 68 / 0.14)",
		purple: "rgb(139 92 246 / 0.16)",
		pink: "rgb(236 72 153 / 0.14)",
		surface: "rgb(127 127 127 / 0.08)",
	};
	const safe = (v: string) => !/(url|expression|image-set|@import|[;{}<>\\])/i.test(v);
	const bg = (v?: string) =>
		v == null ? undefined : (BG_SOFT[v] ?? FG[v] ?? (safe(v) ? v : undefined));
	const size = (v?: number | string) =>
		typeof v === "number" ? `${Math.max(0, v)}px` : typeof v === "string" && safe(v) ? v : undefined;
	const radiusOf = (v?: string | number) =>
		typeof v === "number"
			? `${v}px`
			: ({ sm: "6px", md: "10px", lg: "14px", xl: "20px", full: "999px" } as Record<string, string>)[
					v ?? ""
				];
	const FLEX: Record<string, string> = {
		start: "flex-start",
		end: "flex-end",
		center: "center",
		stretch: "stretch",
		between: "space-between",
	};

	const style = $derived(
		[
			"display:flex",
			`flex-direction:${props.direction === "row" ? "row" : "column"}`,
			props.gap != null ? `gap:${Math.max(0, props.gap) * 4}px` : undefined,
			props.padding != null ? `padding:${Math.max(0, props.padding) * 4}px` : undefined,
			bg(props.background) ? `background:${bg(props.background)}` : undefined,
			radiusOf(props.radius) ? `border-radius:${radiusOf(props.radius)}` : undefined,
			props.radius !== undefined ? "overflow:clip" : undefined,
			props.border ? "border:1px solid rgb(127 127 127 / 0.28)" : undefined,
			size(props.width) ? `width:${size(props.width)}` : undefined,
			size(props.height) ? `height:${size(props.height)}` : undefined,
			props.flex != null
				? `flex:${Math.max(0, props.flex)} 1 0%`
				: typeof props.width === "number"
					? "flex:0 0 auto"
					: undefined,
			props.align ? `align-items:${FLEX[props.align]}` : undefined,
			props.justify ? `justify-content:${FLEX[props.justify]}` : undefined,
			props.wrap ? "flex-wrap:wrap" : undefined,
			"box-sizing:border-box",
		]
			.filter(Boolean)
			.join(";"),
	);
</script>

<div {style}>
	{#if props.children}
		{@render renderNode(props.children)}
	{/if}
</div>
