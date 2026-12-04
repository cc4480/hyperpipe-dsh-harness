import { createLibrary, defineComponent, type PromptOptions } from "@openuidev/svelte-lang";
import { z } from "zod";
import Alert from "./components/Alert.svelte";
import Badge from "./components/Badge.svelte";
import Bars from "./components/Bars.svelte";
import Bar3D from "./components/Bar3D.svelte";
import Scatter3D from "./components/Scatter3D.svelte";
import Surface3D from "./components/Surface3D.svelte";
import Box from "./components/Box.svelte";
import Button from "./components/Button.svelte";
import Caption from "./components/Caption.svelte";
import Card from "./components/Card.svelte";
import Carousel from "./components/Carousel.svelte";
import Celebration from "./components/Celebration.svelte";
import Chart from "./components/Chart.svelte";
import Checkbox from "./components/Checkbox.svelte";
import ChipFilter from "./components/ChipFilter.svelte";
import Code from "./components/Code.svelte";
import CodeBlock from "./components/CodeBlock.svelte";
import Cohorts from "./components/Cohorts.svelte";
import Col from "./components/Col.svelte";
import Column from "./components/Column.svelte";
import CompareToggle from "./components/CompareToggle.svelte";
import Dashboard from "./components/Dashboard.svelte";
import DashboardCard from "./components/DashboardCard.svelte";
import DataChart from "./components/DataChart.svelte";
import DataTable from "./components/DataTable.svelte";
import DatePicker from "./components/DatePicker.svelte";
import DateRangeFilter from "./components/DateRangeFilter.svelte";
import Distribution from "./components/Distribution.svelte";
import Divider from "./components/Divider.svelte";
import Donut from "./components/Donut.svelte";
import Dumbbell from "./components/Dumbbell.svelte";
import Field from "./components/Field.svelte";
import FilterBar from "./components/FilterBar.svelte";
import Flashcard from "./components/Flashcard.svelte";
import FlexRow from "./components/FlexRow.svelte";
import Flow from "./components/Flow.svelte";
import Form from "./components/Form.svelte";
import Funnel from "./components/Funnel.svelte";
import G from "./components/G.svelte";
import GeoMap from "./components/GeoMap.svelte";
import Goal from "./components/Goal.svelte";
import Grid from "./components/Grid.svelte";
import Heatmap from "./components/Heatmap.svelte";
import HtmlView from "./components/HtmlView.svelte";
import Icon from "./components/Icon.svelte";
import IconButton from "./components/IconButton.svelte";
import Image from "./components/Image.svelte";
import Input from "./components/Input.svelte";
import Intervals from "./components/Intervals.svelte";
import Kanban from "./components/Kanban.svelte";
import KeyValue from "./components/KeyValue.svelte";
import KeyValues from "./components/KeyValues.svelte";
import Kpi from "./components/Kpi.svelte";
import Kpis from "./components/Kpis.svelte";
import Label from "./components/Label.svelte";
import Leaderboard from "./components/Leaderboard.svelte";
import Link from "./components/Link.svelte";
import List from "./components/List.svelte";
import ListItem from "./components/ListItem.svelte";
import Markdown from "./components/Markdown.svelte";
import Marker from "./components/Marker.svelte";
import Math from "./components/Math.svelte";
import MetricStat from "./components/DashStat.svelte";
import MultiSelectFilter from "./components/MultiSelectFilter.svelte";
import Path from "./components/Path.svelte";
import PeriodPicker from "./components/PeriodPicker.svelte";
import PointMap from "./components/PointMap.svelte";
import Polygon from "./components/Polygon.svelte";
import Polyline from "./components/Polyline.svelte";
import Popover from "./components/Popover.svelte";
import Pressable from "./components/Pressable.svelte";
import Progress from "./components/Progress.svelte";
import ProgressBar from "./components/ProgressBar.svelte";
import Quote from "./components/Quote.svelte";
import RadioGroup from "./components/RadioGroup.svelte";
import Rect from "./components/Rect.svelte";
import Reference from "./components/Reference.svelte";
import Row from "./components/Row.svelte";
import Scatter from "./components/Scatter.svelte";
import SearchFilter from "./components/SearchFilter.svelte";
import Section from "./components/Section.svelte";
import SegmentedBar from "./components/SegmentedBar.svelte";
import SegmentedControl from "./components/SegmentedControl.svelte";
import Select from "./components/Select.svelte";
import SelectFilter from "./components/SelectFilter.svelte";
import Series from "./components/Series.svelte";
import SimpleTable from "./components/SimpleTable.svelte";
import Slider from "./components/Slider.svelte";
import SmallMultiples from "./components/SmallMultiples.svelte";
import Spacer from "./components/Spacer.svelte";
import Split from "./components/Split.svelte";
import Stack from "./components/Stack.svelte";
import Stat from "./components/Stat.svelte";
import States from "./components/States.svelte";
import StatusTimeline from "./components/StatusTimeline.svelte";
import Svg from "./components/Svg.svelte";
import SvgText from "./components/SvgText.svelte";
import Table from "./components/Table.svelte";
import Text from "./components/Text.svelte";
import TextArea from "./components/TextArea.svelte";
import TextContent from "./components/TextContent.svelte";
import TimeSeries from "./components/TimeSeries.svelte";
import Timeline from "./components/Timeline.svelte";
import Timer from "./components/Timer.svelte";
import Title from "./components/Title.svelte";
import Treemap from "./components/Treemap.svelte";
import Trend from "./components/Trend.svelte";
import Waterfall from "./components/Waterfall.svelte";
import YouTube from "./components/YouTube.svelte";
import Circle from "./components/Circle.svelte";
import Ellipse from "./components/Ellipse.svelte";
import Line from "./components/Line.svelte";

const formatSchema = z.union([
  z.enum(["number","compact","currency","currency-compact","currency-precise","percent","ratio","multiplier","duration","ms","days"]),
  z.object({
    type: z.enum(["number","compact","currency","currency-compact","currency-precise","percent","ratio","multiplier","duration","ms","days"]),
    currency: z.string().optional(),
    decimals: z.number().optional(),
    prefix: z.string().optional(),
    suffix: z.string().optional(),
  }),
]);
const goodWhenSchema = z.enum(["up", "down", "neutral"]);
const toneSchema = z.enum(["good", "bad", "warning", "info", "neutral"]);
const stateSchema = z.union([z.enum(["good", "warning", "bad"]), z.literal(null)]);
const numbersSchema = z.array(z.number().nullable());
const widthSchema = z.enum(["quarter", "third", "half", "two-thirds", "three-quarters", "full"]);
const stackedSchema = z.union([z.boolean(), z.literal("percent")]);
const seriesObjectSchema = z.object({
  name: z.string(),
  values: numbersSchema,
  previous: numbersSchema.optional(),
  mark: z.enum(["line", "area", "bar"]).optional(),
  lows: numbersSchema.optional(),
  highs: numbersSchema.optional(),
});
const referenceObjectSchema = z.object({ label: z.string(), value: z.number(), axis: z.enum(["y", "x"]).optional() });
const markerObjectSchema = z.object({ label: z.string(), at: z.string() });
const optionSchema = z.object({ value: z.string(), label: z.string().optional() });

const TextContentDef = defineComponent({
  name: "TextContent",
  props: z.object({ text: z.string() }),
  description: "Displays a block of text. Supports markdown formatting within the string.",
  component: TextContent,
});

const ButtonDef = defineComponent({
  name: "Button",
  props: z.object({
    label: z.string(),
    action: z.string().optional(),
  }),
  description:
    "A clickable button. The label is shown to the user and used as the follow-up message.",
  component: Button,
});

const ChartDef = defineComponent({
  name: "Chart",
  props: z.object({
    title: z.string(),
    type: z.enum(["bar", "line", "pie", "doughnut"]),
    labels: z.array(z.string()),
    values: z.array(z.number()),
    datasetLabel: z.string().optional(),
  }),
  description:
    "Renders a chart. Use bar for comparisons, line for trends, pie/doughnut for proportions.",
  component: Chart,
});

const DataTableDef = defineComponent({
  name: "DataTable",
  props: z.object({
    caption: z.string().optional(),
    columns: z.array(z.string()),
    rows: z.array(z.array(z.string())),
  }),
  description:
    "A data table. columns are the headers; each row is an array of cell strings in the same order as columns. Use for findings, scan results, inventories, comparisons — any structured rows. Keep every row the same length as columns.",
  component: DataTable,
});

const BadgeDef = defineComponent({
  name: "Badge",
  props: z.object({
    text: z.string(),
    color: z.enum(["neutral", "info", "success", "warning", "danger", "purple", "pink"]).optional(),
    tone: z.enum(["neutral", "success", "warning", "danger", "info"]).optional(),
    icon: z.string().optional(),
  }),
  description:
    "A small status pill. color: neutral, info, success, warning, danger, purple or pink. Use for severity (Critical=danger, High=warning, Medium=info, Low=neutral), status (Open=danger, Fixed=success), or labels.",
  component: Badge,
});

const StatDef = defineComponent({
  name: "Stat",
  props: z.object({
    label: z.string(),
    value: z.string(),
    delta: z.string().optional(),
    tone: z.enum(["neutral", "success", "warning", "danger", "info"]).optional(),
  }),
  description:
    "A single KPI / metric tile with a big value. Use several inside a Grid for a dashboard summary row. delta is a small change note like '+3 since yesterday'.",
  component: Stat,
});

const CodeBlockDef = defineComponent({
  name: "CodeBlock",
  props: z.object({
    code: z.string(),
    language: z.string().optional(),
    title: z.string().optional(),
  }),
  description:
    "A monospace code / command / log block with a copy button. Use for shell commands, code snippets, config, and raw tool output. Put the raw text in code.",
  component: CodeBlock,
});

const KanbanDef = defineComponent({
  name: "Kanban",
  props: z.object({
    columns: z.array(
      z.object({ title: z.string(), items: z.array(z.string()) }),
    ),
  }),
  description:
    "A kanban board. Each column has a title and a list of short card texts. Use for project status, pipelines, and workflow stages (To Do / Doing / Done).",
  component: Kanban,
});

const TimelineDef = defineComponent({
  name: "Timeline",
  props: z.object({
    events: z.array(
      z.object({
        time: z.string(),
        title: z.string(),
        detail: z.string().optional(),
      }),
    ),
  }),
  description:
    "A vertical timeline of events in order. Use for incident timelines, changelogs, schedules, and step-by-step histories.",
  component: Timeline,
});

const AlertDef = defineComponent({
  name: "Alert",
  props: z.object({
    tone: z.enum(["info", "success", "warning", "danger"]).optional(),
    title: z.string(),
    message: z.string().optional(),
  }),
  description:
    "A callout box for something the user must notice: a critical finding, a warning, a success confirmation. Use sparingly, for the most important point only.",
  component: Alert,
});

const ProgressBarDef = defineComponent({
  name: "ProgressBar",
  props: z.object({
    label: z.string(),
    percent: z.number(),
    tone: z.enum(["neutral", "success", "warning", "danger", "info"]).optional(),
  }),
  description:
    "A labeled progress / completion bar. percent is 0-100. Use for coverage, completion, capacity, and scores.",
  component: ProgressBar,
});

const SeriesDef = defineComponent({
  name: "Series",
  props: z.object({
    name: z.string(),
    values: numbersSchema,
    previous: numbersSchema.optional(),
    mark: z.enum(["line", "area", "bar"]).optional(),
    lows: numbersSchema.optional(),
    highs: numbersSchema.optional(),
  }),
  description:
    'One series; previous is the same points for the previous period. Use null for gaps. mark overrides the chart type to mix bars and a line in the same unit, e.g. Series("7-day average", avg, null, "line"). lows/highs shade a band such as a 95% interval: Series("Lift", lift, null, "line", lower, upper). Note: in this app, pass series as plain objects in the parent chart\'s series array.',
  component: Series,
});

const MarkerDef = defineComponent({
  name: "Marker",
  props: z.object({
    label: z.string(),
    at: z.string(),
  }),
  description:
    'An event on a TimeSeries\' time axis (a deploy, incident or launch) at one of its labels: Marker("Deploy v2.4", "Oct 12"). Note: in this app, pass markers as plain objects in TimeSeries\' markers array.',
  component: Marker,
});

const ReferenceDef = defineComponent({
  name: "Reference",
  props: z.object({
    label: z.string(),
    value: z.number(),
    axis: z.enum(["y", "x"]).optional(),
  }),
  description:
    'A target or SLO line: Reference("Target", 99.5). Its chip prints "Target · 1.2M", so label it "Target", not "Target 1.2M". axis "x" draws a vertical line (Scatter only), e.g. an average on the x measure. Note: in this app, pass references as plain objects in the parent chart\'s references array.',
  component: Reference,
});

const BarsDef = defineComponent({
  name: "Bars",
  props: z.object({
    labels: z.array(z.string()),
    series: z.array(seriesObjectSchema),
    format: formatSchema.optional(),
    orientation: z.enum(["horizontal", "vertical"]).optional(),
    stacked: stackedSchema.optional(),
    goodWhen: goodWhenSchema.optional(),
    references: z.array(referenceObjectSchema).optional(),
    diverging: z.array(z.string()).optional(),
  }),
  description:
    'Values across categories. For periods such as weeks or months, use TimeSeries with type "bar". Horizontal (default) for long labels and rankings; vertical for short labels and ordered buckets (histograms). Several series group side by side, or stack (stacked "percent" for each part\'s share). references draw lines such as a 1.0x break-even. diverging [aboveLabel, belowLabel] colours one series by sign around zero, e.g. ["Ahead of plan", "Behind plan"].',
  component: Bars,
});

const DistributionDef = defineComponent({
  name: "Distribution",
  props: z.object({
    labels: z.array(z.string()),
    mins: z.array(z.number()),
    q1s: z.array(z.number()),
    medians: z.array(z.number()),
    q3s: z.array(z.number()),
    maxes: z.array(z.number()),
    format: formatSchema.optional(),
  }),
  description:
    "Spread, not just the average: one box plot per category: whiskers min to max, box the middle 50% (q1 to q3), line the median. For latency, order value, session length, deal size.",
  component: Distribution,
});

const DumbbellDef = defineComponent({
  name: "Dumbbell",
  props: z.object({
    labels: z.array(z.string()),
    before: z.array(z.number()),
    after: z.array(z.number()),
    format: formatSchema.optional(),
    beforeLabel: z.string().optional(),
    afterLabel: z.string().optional(),
    goodWhen: goodWhenSchema.optional(),
  }),
  description:
    "Two values per category joined by a line (before and after, this year and last, two segments) so you see who moved and how far. Reads better than paired bars past a handful of categories.",
  component: Dumbbell,
});

const IntervalsDef = defineComponent({
  name: "Intervals",
  props: z.object({
    labels: z.array(z.string()),
    estimates: z.array(z.number()),
    lows: z.array(z.number()),
    highs: z.array(z.number()),
    format: formatSchema.optional(),
    baseline: z.number().optional(),
    baselineLabel: z.string().optional(),
    goodWhen: goodWhenSchema.optional(),
  }),
  description:
    'Estimates with confidence intervals (forest plot), e.g. experiment lift. An interval clear of the baseline (default 0) is a clear effect: green when better, red when worse, by goodWhen (default "up"; "neutral" colours both sides alike). Intervals that cross the baseline stay grey.',
  component: Intervals,
});

const LeaderboardDef = defineComponent({
  name: "Leaderboard",
  props: z.object({
    labels: z.array(z.string()),
    values: z.array(z.number()),
    format: formatSchema.optional(),
    previous: z.array(z.number()).optional(),
    goodWhen: goodWhenSchema.optional(),
    limit: z.number().optional(),
  }),
  description:
    "Ranked list with inline bars and change vs previous: top channels, pages, campaigns. Shows every item, sorted; a long list scrolls inside the card. limit keeps only the top N.",
  component: Leaderboard,
});

const DonutDef = defineComponent({
  name: "Donut",
  props: z.object({
    labels: z.array(z.string()),
    values: z.array(z.number()),
    format: formatSchema.optional(),
    centerLabel: z.string().optional(),
    previous: z.array(z.number()).optional(),
  }),
  description:
    "Part of a whole with the total as the headline, up to 8 parts; past 8, the smallest fold into Other. previous (last period's values, same order) adds each part's change in share, in points, in the legend. For a compact strip, use SegmentedBar.",
  component: Donut,
});

const SegmentedBarDef = defineComponent({
  name: "SegmentedBar",
  props: z.object({
    labels: z.array(z.string()),
    values: z.array(z.number()),
    format: formatSchema.optional(),
    previous: z.array(z.number()).optional(),
  }),
  description:
    "Part of a whole as one bar with a legend of values and shares; up to 8 parts. previous (last period's values, same order) adds each part's change in share, in points, in the legend. Inside a headline tile, use a Kpi with a Split chart instead.",
  component: SegmentedBar,
});

const TreemapDef = defineComponent({
  name: "Treemap",
  props: z.object({
    labels: z.array(z.string()),
    values: z.array(z.number()),
    format: formatSchema.optional(),
    previous: z.array(z.number()).optional(),
    groups: z.array(z.string()).optional(),
  }),
  description:
    "Part to whole with many parts, or a hierarchy: area is size. groups (same length as labels) nests items under parents and colours by parent, e.g. category → product. Use Donut or SegmentedBar for ≤8 flat parts. previous (last period's values, same order) adds each item's change in share, in points, to its tooltip while compare is on.",
  component: Treemap,
});

const WaterfallDef = defineComponent({
  name: "Waterfall",
  props: z.object({
    labels: z.array(z.string()),
    values: z.array(z.number()),
    format: formatSchema.optional(),
    endLabel: z.string().optional(),
    goodWhen: goodWhenSchema.optional(),
    subtotals: z.array(z.string()).optional(),
  }),
  description:
    'How a total moved: the first value is the starting total, the rest are signed changes, the end total is computed. Increases and decreases wear the good/bad status colours; pass goodWhen "down" when a decrease is the good outcome (costs). E.g. Waterfall(["Start MRR", "New", "Expansion", "Churn"], [398200, 18400, 9100, -9300], "currency-compact", "End MRR"). subtotals names labels drawn as the running total at that point (their values are ignored; pass 0), for a P&L: Waterfall(["Revenue", "Cost of sales", "Gross profit", "Operating costs"], [820000, -310000, 0, -280000], "currency-compact", "Operating profit", "up", ["Gross profit"]).',
  component: Waterfall,
});

const TimeSeriesDef = defineComponent({
  name: "TimeSeries",
  props: z.object({
    labels: z.array(z.string()),
    series: z.array(seriesObjectSchema),
    type: z.enum(["line", "area", "bar"]).optional(),
    format: formatSchema.optional(),
    stacked: stackedSchema.optional(),
    references: z.array(referenceObjectSchema).optional(),
    goodWhen: goodWhenSchema.optional(),
    markers: z.array(markerObjectSchema).optional(),
    curve: z.enum(["smooth", "linear", "step"]).optional(),
    forecastFrom: z.string().optional(),
  }),
  description:
    'A metric over time. type "line" (default) for rates, "area" for volumes (stacked for parts of a whole; stacked "percent" for each part\'s share over time), "bar" for counts per period. markers flag events on the time axis. curve "step" for values that change in steps (prices, limits, plan tiers). forecastFrom is the first projected label: from there the line is dashed and the region shaded.',
  component: TimeSeries,
});

const SmallMultiplesDef = defineComponent({
  name: "SmallMultiples",
  props: z.object({
    labels: z.array(z.string()),
    series: z.array(seriesObjectSchema),
    type: z.enum(["area", "line"]).optional(),
    format: formatSchema.optional(),
    columns: z.number().optional(),
  }),
  description:
    'A grid of small charts, one per series, on one shared scale, for more than 8 series, or when lines would tangle. Same unit across panels; never use it to mix units. type "area" (default) or "line"; columns fixes the grid (default fits ~180px panels). A Series\' previous draws the previous period as a grey dashed line in its panel.',
  component: SmallMultiples,
});

const StatusTimelineDef = defineComponent({
  name: "StatusTimeline",
  props: z.object({
    labels: z.array(z.string()),
    periods: z.array(z.string()),
    states: z.array(z.union([z.enum(["good", "warning", "bad"]), z.null()])),
  }),
  description:
    'Uptime per service over time: one strip per service, one cell per period. labels, periods and states have one entry per cell: its service, its period and its state, as query rows give them: StatusTimeline(s.rows.service, s.rows.day, s.rows.state). A state is "good" (up), "warning" (degraded) or "bad" (down), or null for no data; the legend names them Up, Degraded and Down.',
  component: StatusTimeline,
});

const ColumnDef = defineComponent({
  name: "Column",
  props: z.object({
    label: z.string(),
    values: z.array(
      z.union([
        z.string(),
        z.number(),
        z.literal(null),
        numbersSchema,
        z.array(z.string().nullable()),
      ]),
    ),
    kind: z
      .enum([
        "text",
        "primary",
        "number",
        "bar",
        "delta",
        "badge",
        "sparkline",
        "chip",
        "date",
        "progress",
        "states",
        "link",
        "person",
      ])
      .optional(),
    format: formatSchema.optional(),
    tones: z.record(z.string(), z.enum(["good", "bad", "danger", "warning", "info", "neutral"])).optional(),
    goodWhen: goodWhenSchema.optional(),
    total: z.enum(["sum", "average"]).optional(),
  }),
  description:
    'One column of a Table — pass Column objects inline in Table\'s columns array. kind: "primary" (bold first column), "text", "number", "bar" (number with inline bar), "delta" (signed change coloured by goodWhen), "badge" (tones maps statuses to a tone: good, bad, danger, warning, info or neutral; plain categories stay neutral), "sparkline" (values are number arrays), "chip" (a category such as plan, channel or region as a neutral chip; an array gives several tags), "date" ("2026-11-08" shown as Nov 8), "progress" (0–100, a share of a goal with a bar to 100%), "states" (one status dot per period: arrays of "good" | "warning" | "bad" | null), "link" (a URL, shown without https:// and opened in a new tab), "person" (a name with an initials avatar, for owners and assignees). total ("sum" or "average") only for amounts that add up across rows: never unique counts, rates, shares or per-unit values like CAC. goodWhen only matters for kind "delta". A "delta" holds the change itself: with no format it prints a percent change (3.1 → "+3.1%"); do not add format "percent" for that, which is for a change in a rate and prints points (0.4 → "+0.4 pts").',
  component: Column,
});

const TableDef = defineComponent({
  name: "Table",
  props: z.object({
    columns: z.array(z.union([ColumnDef.ref, z.object({
        label: z.string(),
        values: z.array(
          z.union([
            z.string(),
            z.number(),
            z.literal(null),
            numbersSchema,
            z.array(z.string().nullable()),
          ]),
        ),
        kind: z
          .enum([
            "text",
            "primary",
            "number",
            "bar",
            "delta",
            "badge",
            "sparkline",
            "chip",
            "date",
            "progress",
            "states",
            "link",
            "person",
          ])
          .optional(),
        format: formatSchema.optional(),
        tones: z.record(z.string(), z.enum(["good", "bad", "danger", "warning", "info", "neutral"])).optional(),
        goodWhen: goodWhenSchema.optional(),
        total: z.enum(["sum", "average"]).optional(),
      })])), pageSize: z.number().optional(),
    totals: z.boolean().optional(),
    search: z.string().optional(),
    groupBy: z.string().optional(),
  }),
  description:
    "Sortable, paged table (default pageSize 10). columns is an array of Column objects written inline (see Column for the kind/format/tones guidance); every column's values array has one entry per row, in row order. totals adds a totals row for Columns that set total. search is the text to keep matching rows for. groupBy names a column (usually a chip or badge column) to group rows under a heading with their count.",
  component: Table,
});

const ChipFilterDef = defineComponent({
  name: "ChipFilter",
  props: z.object({
    value: z.string(),
    options: z.array(optionSchema),
    label: z.string().optional(),
  }),
  description:
    "Pills for 2–6 segments; one is always selected. value is the initially selected option's value; the selection is kept locally in the pill row. In a FilterBar for a dashboard-wide segment, or in a Card's controls to switch that card's breakdown (leave label out there: the card title names it).",
  component: ChipFilter,
});

const DateRangeFilterDef = defineComponent({
  name: "DateRangeFilter",
  props: z.object({
    value: z.string(),
    options: z.array(optionSchema).optional(),
    label: z.string().optional(),
  }),
  description:
    'Dropdown of preset options (default 7d, 30d, 90d, 12m, ytd) plus a custom range picked with two date fields. value is the initial selection: a preset key ("30d") or a custom range "2026-10-01..2026-10-31"; the selection is kept locally.',
  component: DateRangeFilter,
});

const MultiSelectFilterDef = defineComponent({
  name: "MultiSelectFilter",
  props: z.object({
    value: z.array(z.string()),
    options: z.array(optionSchema),
    label: z.string(),
  }),
  description:
    "Dropdown with checkboxes. value is the initially selected options' values ([] means all); the selection is kept locally in the dropdown.",
  component: MultiSelectFilter,
});

const PeriodPickerDef = defineComponent({
  name: "PeriodPicker",
  props: z.object({
    value: z.string(),
    options: z.array(optionSchema),
  }),
  description:
    'Segmented control for a few date presets, e.g. [{value: "7d", label: "7D"}, {value: "30d", label: "30D"}]. value is the initially selected option\'s value ("30d"); the selection is kept locally in the control.',
  component: PeriodPicker,
});

const SearchFilterDef = defineComponent({
  name: "SearchFilter",
  props: z.object({
    value: z.string(),
    placeholder: z.string().optional(),
  }),
  description:
    "Search box. value is the text it starts with (usually \"\"); what the user types is kept locally in the box. Pair it with a Table by passing the same text as the Table's search.",
  component: SearchFilter,
});

const SelectFilterDef = defineComponent({
  name: "SelectFilter",
  props: z.object({
    value: z.string(),
    options: z.array(optionSchema),
    label: z.string(),
  }),
  description:
    "Dropdown for one value out of a longer list. value is the initially selected option's value; the selection is kept locally. In a FilterBar for a dashboard-wide segment, or in a Card's controls to switch that card's breakdown.",
  component: SelectFilter,
});

const FilterBarDef = defineComponent({
  name: "FilterBar",
  props: z.object({
    children: z.array(
      z.union([
        PeriodPickerDef.ref,
        DateRangeFilterDef.ref,
        ChipFilterDef.ref,
        SelectFilterDef.ref,
        MultiSelectFilterDef.ref,
        SearchFilterDef.ref,
      ]),
    ),
  }),
  description: "Sticky row of dashboard-wide filters, right after the header. Put the filter components in children, in the order they should appear.",
  component: FilterBar,
});

const FlowDef = defineComponent({
  name: "Flow",
  props: z.object({
    from: z.array(z.string()),
    to: z.array(z.string()),
    values: z.array(z.number()),
    format: formatSchema.optional(),
    previous: z.array(z.number()).optional(),
  }),
  description:
    'Sankey of a quantity between stages. from, to and values have one entry per link, written in: Flow(["Paid search", "Signed up"], ["Signed up", "Activated"], [1210, 640]). Name loss nodes "Dropped", "Exited" or "Churned" (drawn grey). Links only move forward: one that loops back to an earlier node isn\'t drawn. Keep to ~4 columns and ~15 nodes. previous (last period\'s volume, one per link) adds each link\'s change to its tooltip.',
  component: Flow,
});

const FunnelDef = defineComponent({
  name: "Funnel",
  props: z.object({
    labels: z.array(z.string()),
    values: z.array(z.number()),
    format: formatSchema.optional(),
    previous: z.array(z.number()).optional(),
    shape: z.enum(["bars", "funnel"]).optional(),
    segments: z
      .array(z.object({ name: z.string(), values: z.array(z.number().nullable()) }))
      .optional(),
    basis: z.enum(["step", "start"]).optional(),
  }),
  description:
    'Ordered conversion steps, scaled to the first step, with step-to-step conversion and drop-off; the weakest step is flagged. A switch reads the rates step to step or from the start; basis "start" opens on the second. segments splits each step by plan, channel or cohort: an array of {name, values} objects, one value per step, summing to values (up to 8); a split funnel doesn\'t draw previous. shape "bars" (default) lists the steps as rows; "funnel" draws the steps as centered, narrowing bars.',
  component: Funnel,
});

const CohortsDef = defineComponent({
  name: "Cohorts",
  props: z.object({
    cohorts: z.array(z.string()),
    periods: z.array(z.string()),
    values: numbersSchema,
    sizes: z.array(z.number()).optional(),
    format: formatSchema.optional(),
    view: z.enum(["percent", "people"]).optional(),
    showValues: z.boolean().optional(),
  }),
  description:
    'Retention grid. cohorts, periods and values have one entry per cell: its cohort, its period and the % of that cohort active in it, e.g. Cohorts(["Jan", "Jan", "Feb"], ["Month 0", "Month 1", "Month 0"], [100, 62, 100], [420, 420, 380]). sizes is the cohort\'s size, repeated on each of its cells. Leave out (or null) the periods a cohort has not reached. Periods start at "Week 0" or "Month 0". A Show switch in the header prints the cells as Percent or Count (people: size × rate), or nothing (None, the default); showValues true opens it on view ("percent" or "people").',
  component: Cohorts,
});

const HeatmapDef = defineComponent({
  name: "Heatmap",
  props: z.object({
    rows: z.array(z.string()),
    columns: z.array(z.string()),
    values: numbersSchema,
    format: formatSchema.optional(),
    showValues: z.boolean().optional(),
    midpoint: z.number().optional(),
    view: z.enum(["count", "total", "row"]).optional(),
  }),
  description:
    'Magnitude across two categories (weekday × hour). rows, columns and values have one entry per cell: its row label, its column label and its value, e.g. Heatmap(["Mon", "Mon", "Tue"], ["9am", "10am", "9am"], [12, 30, 9]). Rows and columns draw in order of first appearance; a cell left out or null is no data. A Show switch in the header prints the cells as Count, % of total or % of row (colouring by that reading), or nothing (None, the default); showValues true opens it on view ("count", "total" or "row"). midpoint switches to a two-pole diverging scale around it, for values with a direction (change, variance vs plan, correlation): 0 for change.',
  component: Heatmap,
});

const ScatterDef = defineComponent({
  name: "Scatter",
  props: z.object({
    labels: z.array(z.string()),
    xs: numbersSchema,
    ys: numbersSchema,
    xLabel: z.string(),
    yLabel: z.string(),
    xFormat: formatSchema.optional(),
    yFormat: formatSchema.optional(),
    sizes: numbersSchema.optional(),
    groups: z.array(z.string()).optional(),
    references: z
      .array(
        z.object({
          label: z.string(),
          value: z.number(),
          axis: z.enum(["y", "x"]).optional(),
        }),
      )
      .optional(),
    sizeLabel: z.string().optional(),
    quadrants: z.array(z.string()).optional(),
  }),
  description:
    'Two measures per item, one entry per item in labels, xs and ys: Scatter(["A", "B"], [12000, 8000], [3.1, 2.2], "Spend", "ROAS", "currency-compact", "multiplier"). sizes scales each dot by a third measure (sizeLabel names it, e.g. "Signups"); groups gives each item a group (up to 8, each with its own colour; past eight the smallest fold into the last colours). A point with a null x or y isn\'t drawn and is named under the chart. Up to 10 points label themselves. references draw targets or averages as plain objects {label, value, axis}: axis "x" is a vertical line, "y" (or omitted) horizontal; together they split the plot into quadrants, which quadrants labels with 4 names.',
  component: Scatter,
});

const Bar3DDef = defineComponent({
  name: "Bar3D",
  props: z.object({
    xLabels: z.array(z.string()),
    yLabels: z.array(z.string()),
    values: numbersSchema,
  }),
  description:
    "A rotating 3D bar chart (WebGL) over two categories \u2014 the showpiece version of Heatmap for magnitude across two dimensions, e.g. sales by region \u00d7 quarter. values holds one number per cell in row-major order: for each yLabel, one value per xLabel, e.g. Bar3D([\"Q1\", \"Q2\"], [\"North\", \"South\"], [10, 14, 7, 9]). It slowly auto-rotates and the user can drag it. Use sparingly \u2014 at most one 3D visual per dashboard, in a two-thirds or full DashboardCard.",
  component: Bar3D,
});

const Scatter3DDef = defineComponent({
  name: "Scatter3D",
  props: z.object({
    points: numbersSchema,
    xName: z.string().optional(),
    yName: z.string().optional(),
    zName: z.string().optional(),
  }),
  description:
    "A rotating 3D scatter (WebGL): points is a flat array of x, y, z triples, e.g. Scatter3D([120, 30, 5, 98, 44, 9]) plots two points. For three-measure data (usage \u00d7 revenue \u00d7 churn). xName, yName and zName label the axes. Use sparingly \u2014 at most one 3D visual per dashboard, in a two-thirds or full DashboardCard.",
  component: Scatter3D,
});

const Surface3DDef = defineComponent({
  name: "Surface3D",
  props: z.object({
    xLabels: z.array(z.string()),
    yLabels: z.array(z.string()),
    values: numbersSchema,
  }),
  description:
    "A rotating 3D surface (WebGL) over a numeric grid \u2014 for smooth magnitude landscapes (conversion by price \u00d7 term, load by hour \u00d7 day). Same data shape as Bar3D: values in row-major order, one per yLabel \u00d7 xLabel cell. Use sparingly \u2014 at most one 3D visual per dashboard, in a two-thirds or full DashboardCard.",
  component: Surface3D,
});

const GeoMapDef = defineComponent({
  name: "GeoMap",
  props: z.object({
    region: z.enum(["world", "us"]),
    labels: z.array(z.string()),
    values: z.array(z.number()),
    format: formatSchema.optional(),
    previous: z.array(z.number()).optional(),
    goodWhen: goodWhenSchema.optional(),
    limit: z.number().optional(),
    view: z.enum(["count", "total"]).optional(),
  }),
  description:
    'Regions as a tile grid with a ranked list of every region (limit keeps the top N). region "world" takes country names or ISO codes ("DE", "GBR"); "us" takes state names or codes ("NY"). A switch reads regions as counts or % of total (view "total" opens on shares); previous adds each region\'s change, coloured by goodWhen. Use width "two-thirds" or "full" where the layout supports it.',
  component: GeoMap,
});

const PointMapDef = defineComponent({
  name: "PointMap",
  props: z.object({
    region: z.enum(["world", "us"]),
    labels: z.array(z.string()),
    lats: z.array(z.number()),
    lons: z.array(z.number()),
    values: z.array(z.number()),
    format: formatSchema.optional(),
    previous: z.array(z.number()).optional(),
    goodWhen: goodWhenSchema.optional(),
    groups: z.array(z.string()).optional(),
    valueLabel: z.string().optional(),
  }),
  description:
    'Values at places (stores, cities, offices, data centres) as circles sized by value (area, not radius) plotted by latitude/longitude for a world or US view, with a ranked list beside it. lats/lons in degrees. previous adds each place\'s change, coloured by goodWhen. groups gives each place a type, drawn as its own colour. valueLabel names the measure ("Headcount"). The 8 biggest places label themselves. For values by country or US state, use GeoMap.',
  component: PointMap,
});

const GoalDef = defineComponent({
  name: "Goal",
  props: z.object({
    label: z.string(),
    value: z.number(),
    target: z.number(),
    format: formatSchema.optional(),
    pace: z.number().optional(),
    goodWhen: goodWhenSchema.optional(),
    previous: z.number().optional(),
  }),
  description:
    'Progress toward a target. pace (0–1) is how far through the period we are; the bar marks ahead/behind pace. goodWhen "down" makes target a ceiling (churn ≤ 2%). The bar takes the state\'s colour; past its target or limit, a tick marks it and the overrun shows beyond, with the amount named. Stack several in one Card. previous is where it stood at the same point last period: a grey tick on the track. For a single headline number with a target, use a Kpi with a target instead; Goal is for several targets stacked in one card.',
  component: Goal,
});

const KeyValueDef = defineComponent({
  name: "KeyValue",
  props: z.object({
    label: z.string(),
    value: z.union([z.number(), z.string()]),
    format: formatSchema.optional(),
    previous: z.number().nullable().optional(),
    goodWhen: goodWhenSchema.optional(),
  }),
  description:
    "One row of KeyValues: a number (with format and change vs previous) or a short text.",
  component: KeyValue,
});

const KeyValuesDef = defineComponent({
  name: "KeyValues",
  props: z.object({
    rows: z.array(KeyValueDef.ref),
  }),
  description:
    'Label/value fact rows: KeyValues([KeyValue("Trials", 572, "number", 547), KeyValue("Owner", "Growth team")]).',
  component: KeyValues,
});

const KpiDef = defineComponent({
  name: "Kpi",
  props: z.object({
    label: z.string(),
    value: z.union([z.number(), z.string()]).nullable().optional(),
    format: formatSchema.optional(),
    previous: z.number().nullable().optional(),
    goodWhen: goodWhenSchema.optional(),
    hint: z.string().optional(),
    tone: toneSchema.optional(),
    // Flattened from the repo's `chart` node union (at most one chart per tile):
    trendValues: numbersSchema.optional(),
    trendPrevious: numbersSchema.optional(),
    target: z.number().optional(),
    splitLabels: z.array(z.string()).optional(),
    splitValues: z.array(z.number()).optional(),
    states: z.array(stateSchema).optional(),
  }),
  description:
    'Stat tile, only inside Kpis. value is a number, shown with format and its change vs previous (the same measure one period earlier), or a short text such as a plan, status or version (no format or previous; tone colours its status dot). hint is a short subtitle such as "Paid plans only". It can carry at most one small chart, flattened into props: trendValues (8–13 numbers) + optional trendPrevious for a sparkline; target for progress toward a goal; splitLabels + splitValues for what a total is made of; states (good/warning/bad/null per period) for a status strip.',
  component: Kpi,
});

const KpisDef = defineComponent({
  name: "Kpis",
  props: z.object({
    items: z.array(KpiDef.ref),
  }),
  description:
    "A strip of Kpi tiles that lays itself out: up to 6 per row, wrapping into balanced rows when narrow. Tiles are equal width; just list them.",
  component: Kpis,
});

const ProgressDef = defineComponent({
  name: "Progress",
  props: z.object({
    target: z.number(),
  }),
  description:
    'A Kpi\'s progress toward target (a limit when its goodWhen is "down"). For one headline number; several targets in a card are Goals. In this port the Kpi tile takes target directly as a prop; Progress emitted on its own renders as a target marker.',
  component: Progress,
});

const SplitDef = defineComponent({
  name: "Split",
  props: z.object({
    labels: z.array(z.string()),
    values: z.array(z.number()),
  }),
  description:
    "What a Kpi's total is made of, up to 3 parts, one label and one value each. For totals only, never rates or averages; a card about composition is a SegmentedBar. In this port a Kpi takes splitLabels/splitValues directly; Split also renders standalone as a segmented bar with a legend.",
  component: Split,
});

const MetricStatDef = defineComponent({
  name: "MetricStat",
  props: z.object({
    value: z.number().nullable(),
    format: formatSchema.optional(),
    previous: z.number().nullable().optional(),
    goodWhen: goodWhenSchema.optional(),
    label: z.string().optional(),
  }),
  description: "Headline number at the top of a Card, with change vs previous.",
  component: MetricStat,
});

const StatesDef = defineComponent({
  name: "States",
  props: z.object({
    states: z.array(stateSchema),
  }),
  description:
    "A Kpi's status strip: one dot per period, null for no data. In this port a Kpi takes states directly as a prop; States also renders standalone as a dot strip.",
  component: States,
});

const TrendDef = defineComponent({
  name: "Trend",
  props: z.object({
    values: numbersSchema,
    previous: numbersSchema.optional(),
  }),
  description:
    "A Kpi's sparkline, 8–13 points. previous is the same points one period earlier, drawn dashed. In this port a Kpi takes trendValues/trendPrevious directly; Trend also renders standalone as a sparkline.",
  component: Trend,
});

const CaptionDef = defineComponent({
  name: "Caption",
  props: z.object({
    text: z.string(),
    color: z.string().optional(),
  }),
  description: "Small secondary text.",
  component: Caption,
});

const CelebrationDef = defineComponent({
  name: "Celebration",
  props: z.object({
    when: z.boolean(),
  }),
  description:
    "Bursts confetti when its condition turns true, e.g. Celebration($score == 5) at the end of a quiz.",
  component: Celebration,
});

const CheckboxDef = defineComponent({
  name: "Checkbox",
  props: z.object({
    checked: z.boolean(),
    label: z.string(),
    lineThrough: z.boolean().optional(),
    rules: z.object({ required: z.boolean().optional() }).optional(),
  }),
  description:
    "lineThrough strikes the label when checked, for to-do lists. rules takes only required.",
  component: Checkbox,
});

const CodeDef = defineComponent({
  name: "Code",
  props: z.object({
    code: z.string(),
    language: z.string().optional(),
  }),
  description: "Code block with a copy button.",
  component: Code,
});

const HtmlViewDef = defineComponent({
  name: "HtmlView",
  props: z.object({
    html: z.string(),
    height: z.number().optional(),
    title: z.string().optional(),
  }),
  description:
    "An HTML snippet rendered inline (sanitized: scripts and event handlers are stripped). Fits its content unless height is set.",
  component: HtmlView,
});

const IconDef = defineComponent({
  name: "Icon",
  props: z.object({
    name: z.string(),
    size: z.enum(["sm", "md", "lg", "xl"]).optional(),
    color: z.string().optional(),
  }),
  description: 'Lucide icon by name, e.g. "map-pin".',
  component: Icon,
});

const IconButtonDef = defineComponent({
  name: "IconButton",
  props: z.object({
    icon: z.string(),
    action: z.string().optional(),
    label: z.string().optional(),
    variant: z.enum(["outline", "ghost", "solid"]).optional(),
  }),
  description: "Round icon-only button; label is read aloud. Needs an action.",
  component: IconButton,
});

const LinkDef = defineComponent({
  name: "Link",
  props: z.object({
    text: z.string(),
    url: z.string(),
  }),
  description: "Opens an http(s) URL in a new tab.",
  component: Link,
});

const MarkdownDef = defineComponent({
  name: "Markdown",
  props: z.object({
    text: z.string(),
  }),
  description: "Prose with headings, lists, quotes, code and tables.",
  component: Markdown,
});

const MathDef = defineComponent({
  name: "Math",
  props: z.object({
    tex: z.string(),
    inline: z.boolean().optional(),
  }),
  description:
    'LaTeX formula, e.g. Math("E = mc^2"); inline true to sit in a Text list.',
  component: Math,
});

const ImageDef = defineComponent({
  name: "Image",
  props: z.object({
    src: z.string(),
    alt: z.string(),
    aspectRatio: z.number().optional(),
    radius: z
      .union([z.enum(["sm", "md", "lg", "xl", "full"]), z.number()])
      .optional(),
    fit: z.enum(["cover", "contain"]).optional(),
  }),
  description:
    "Photo from a URL the user or a tool gave; never invent a URL. If it fails to load, an empty photo placeholder shows. aspectRatio is 0.2 to 5 (default 1.5).",
  component: Image,
});

const QuoteDef = defineComponent({
  name: "Quote",
  props: z.object({
    text: z.string(),
    cite: z.string().optional(),
  }),
  description: "A quotation or a callout with a side rule; cite names the source.",
  component: Quote,
});

const RadioGroupDef = defineComponent({
  name: "RadioGroup",
  props: z.object({
    value: z.string().optional(),
    options: z.array(
      z.union([
        z.string(),
        z.object({
          value: z.string(),
          label: z.string(),
          description: z.string().optional(),
        }),
      ]),
    ),
    label: z.string().optional(),
    variant: z.enum(["list", "pills", "cards"]).optional(),
  }),
  description:
    "pills for short choices; cards for choices that need a description line.",
  component: RadioGroup,
});

const SegmentedControlDef = defineComponent({
  name: "SegmentedControl",
  props: z.object({
    value: z.string().optional(),
    options: z.array(
      z.union([
        z.string(),
        z.object({ value: z.string(), label: z.string() }),
      ]),
    ),
    block: z.boolean().optional(),
  }),
  description: "2 to 4 short choices in a row.",
  component: SegmentedControl,
});

const SliderDef = defineComponent({
  name: "Slider",
  props: z.object({
    value: z.number(),
    min: z.number(),
    max: z.number(),
    step: z.number().optional(),
    label: z.string().optional(),
    unit: z.string().optional(),
    marks: z
      .array(z.object({ value: z.number(), label: z.string() }))
      .optional(),
  }),
  description: 'Shows label and value; unit like "%" or "$" formats the value.',
  component: Slider,
});

const SpacerDef = defineComponent({
  name: "Spacer",
  props: z.object({}),
  description: "Fills the free space in a Row.",
  component: Spacer,
});

const TextDef = defineComponent({
  name: "Text",
  props: z.object({
    text: z.union([
      z.string(),
      z.array(z.union([z.string(), MathDef.ref, BadgeDef.ref, IconDef.ref])),
    ]),
    size: z.enum(["xs", "sm", "md", "lg"]).optional(),
    color: z.string().optional(),
    weight: z.enum(["normal", "medium", "semibold"]).optional(),
    italic: z.boolean().optional(),
    lineThrough: z.boolean().optional(),
    tabularNums: z.boolean().optional(),
    maxLines: z.number().optional(),
  }),
  description:
    'Paragraph; supports **bold**, *italic*, `code` and [links](https://…). text may be a list mixing strings and inline components: [Icon("clock", "sm"), " 25 min · ", Badge("Easy")].',
  component: Text,
});

const TimerDef = defineComponent({
  name: "Timer",
  props: z.object({
    seconds: z.number(),
    label: z.string().optional(),
  }),
  description:
    "Countdown with start, pause and reset. It counts the given seconds down to 0.",
  component: Timer,
});

const TitleDef = defineComponent({
  name: "Title",
  props: z.object({
    text: z.string(),
    size: z.enum(["sm", "md", "lg", "xl", "2xl", "3xl"]).optional(),
    color: z.string().optional(),
  }),
  description: "Heading; md for a card title, lg for a section, 2xl for a big number.",
  component: Title,
});

const YouTubeDef = defineComponent({
  name: "YouTube",
  props: z.object({
    video: z.string(),
    title: z.string().optional(),
  }),
  description: "Embedded YouTube video by id or URL. Only a video you know exists.",
  component: YouTube,
});

const CompareToggleDef = defineComponent({
  name: "CompareToggle",
  props: z.object({
    label: z.string().optional(),
    defaultOn: z.boolean().optional(),
    options: z.array(optionSchema).optional(),
  }),
  description:
    "A compare-period switch for a dashboard. Add one only when something it switches is given previous values: a Series, a Trend, a Funnel, a Goal, a Flow, or a Donut, SegmentedBar or Treemap. Without options it is one choice named by label (default \"Previous period\"); defaultOn starts it on.",
  component: CompareToggle,
});

const DatePickerDef = defineComponent({
  name: "DatePicker",
  props: z.object({
    value: z.string(),
    label: z.string().optional(),
    min: z.string().optional(),
    max: z.string().optional(),
    rules: z.object({ required: z.boolean().optional() }).optional(),
  }),
  description: "A date field; value is \"YYYY-MM-DD\". min/max bound the pickable range.",
  component: DatePicker,
});

const DividerDef = defineComponent({
  name: "Divider",
  props: z.object({}),
  description: "A thin horizontal rule between blocks.",
  component: Divider,
});

const InputDef = defineComponent({
  name: "Input",
  props: z.object({
    value: z.union([z.string(), z.number()]),
    label: z.string().optional(),
    type: z.enum(["text", "number"]).optional(),
    placeholder: z.string().optional(),
    rules: z.object({ required: z.boolean().optional() }).optional(),
  }),
  description: "Text or number field; a number field stores numbers, and null when emptied.",
  component: Input,
});

const LabelDef = defineComponent({
  name: "Label",
  props: z.object({ text: z.string() }),
  description: "Field or group label.",
  component: Label,
});

const SelectDef = defineComponent({
  name: "Select",
  props: z.object({
    value: z.string(),
    options: z.array(z.union([z.string(), z.object({ value: z.string(), label: z.string(), description: z.string().optional() })])),
    label: z.string().optional(),
    placeholder: z.string().optional(),
    rules: z.object({ required: z.boolean().optional() }).optional(),
  }),
  description: "Dropdown, for long option lists.",
  component: Select,
});

const TextAreaDef = defineComponent({
  name: "TextArea",
  props: z.object({
    value: z.string(),
    label: z.string().optional(),
    placeholder: z.string().optional(),
    rows: z.number().optional(),
    rules: z.object({ required: z.boolean().optional() }).optional(),
  }),
  description: "Multi-line text field; rows is 2 to 20 (default 3).",
  component: TextArea,
});

const SimpleTableDef = defineComponent({
  name: "SimpleTable",
  props: z.object({
    columns: z.array(z.string()),
    rows: z.array(z.array(z.any())),
  }),
  description:
    "Simple table: each row lists its cells in column order; a cell may be a component (e.g. a Badge). Number columns align right. For typed dashboard data use Table; for plain string grids DataTable also works.",
  component: SimpleTable,
});

const DataChartDef = defineComponent({
  name: "DataChart",
  props: z.object({
    type: z.enum(["bar", "line", "area", "pie", "donut", "scatter"]),
    data: z.array(z.record(z.string(), z.union([z.string(), z.number()]))),
    x: z.string().optional(),
    series: z.array(z.string()).optional(),
    format: z.enum(["number", "percent"]).optional(),
    stacked: z.boolean().optional(),
    height: z.number().optional(),
  }),
  description:
    "Chart from row records: data is an array of objects; x names the category key (default the first string key); series names the numeric keys to plot (default all numeric keys). type: bar, line, area, pie, donut or scatter.",
  component: DataChart,
});

const RectDef = defineComponent({
  name: "Rect",
  props: z.object({ x: z.number(), y: z.number(), width: z.number(), height: z.number(), rx: z.number().optional(), fill: z.string().optional(), stroke: z.string().optional(), strokeWidth: z.number().optional(), opacity: z.number().optional(), }),
  description: "Rectangle inside an Svg.",
  component: Rect,
});

const CircleDef = defineComponent({
  name: "Circle",
  props: z.object({ cx: z.number(), cy: z.number(), r: z.number(), fill: z.string().optional(), stroke: z.string().optional(), strokeWidth: z.number().optional(), opacity: z.number().optional(), }),
  description: "Circle inside an Svg.",
  component: Circle,
});

const EllipseDef = defineComponent({
  name: "Ellipse",
  props: z.object({ cx: z.number(), cy: z.number(), rx: z.number(), ry: z.number(), fill: z.string().optional(), stroke: z.string().optional(), strokeWidth: z.number().optional(), opacity: z.number().optional(), }),
  description: "Ellipse inside an Svg.",
  component: Ellipse,
});

const LineDef = defineComponent({
  name: "Line",
  props: z.object({ x1: z.number(), y1: z.number(), x2: z.number(), y2: z.number(), stroke: z.string().optional(), strokeWidth: z.number().optional(), opacity: z.number().optional(), }),
  description: "Line inside an Svg.",
  component: Line,
});

const PathDef = defineComponent({
  name: "Path",
  props: z.object({ d: z.string(), fill: z.string().optional(), stroke: z.string().optional(), strokeWidth: z.number().optional(), opacity: z.number().optional(), }),
  description: "SVG path inside an Svg; d is the path data.",
  component: Path,
});

const PolygonDef = defineComponent({
  name: "Polygon",
  props: z.object({ points: z.string(), fill: z.string().optional(), stroke: z.string().optional(), strokeWidth: z.number().optional(), opacity: z.number().optional(), }),
  description: "Polygon inside an Svg; points is a space-separated x,y list.",
  component: Polygon,
});

const PolylineDef = defineComponent({
  name: "Polyline",
  props: z.object({ points: z.string(), stroke: z.string().optional(), strokeWidth: z.number().optional(), opacity: z.number().optional(), }),
  description: "Open polyline inside an Svg.",
  component: Polyline,
});

const SvgTextDef = defineComponent({
  name: "SvgText",
  props: z.object({ text: z.string(), x: z.number(), y: z.number(), size: z.number().optional(), anchor: z.enum(["start", "middle", "end"]).optional(), weight: z.enum(["normal", "medium", "semibold"]).optional(), fill: z.string().optional(), opacity: z.number().optional(), }),
  description: "Text inside an Svg.",
  component: SvgText,
});

const GDef = defineComponent({
  name: "G",
  props: z.object({
    transform: z.string().optional(),
    opacity: z.number().optional(),
    children: z.array(z.union([RectDef.ref, CircleDef.ref, EllipseDef.ref, LineDef.ref, PathDef.ref, PolygonDef.ref, PolylineDef.ref, SvgTextDef.ref])),
  }),
  description: "Groups Svg shapes under one transform/opacity.",
  component: G,
});

const SvgDef = defineComponent({
  name: "Svg",
  props: z.object({
    svg: z.string().optional(),
    viewBox: z.string().optional(),
    label: z.string().optional(),
    width: z.union([z.number(), z.string()]).optional(),
    height: z.union([z.number(), z.string()]).optional(),
    children: z.array(z.union([RectDef.ref, CircleDef.ref, EllipseDef.ref, LineDef.ref, PathDef.ref, PolygonDef.ref, PolylineDef.ref, SvgTextDef.ref, GDef.ref])).optional(),
  }),
  description:
    "A drawing. Either pass raw SVG markup as svg, or build it from shape children (Rect, Circle, Ellipse, Line, Path, Polygon, Polyline, SvgText, G) with a viewBox such as \"0 0 100 100\". label says in a few words what it shows: always give one.",
  component: Svg,
});

const ListItemDef = defineComponent({
  name: "ListItem",
  props: z.object({
    title: z.string(),
    description: z.string().optional(),
    marker: z.string().optional(),
    children: z.array(z.union([TextContentDef.ref, ButtonDef.ref, ChartDef.ref, DataChartDef.ref, DataTableDef.ref, TableDef.ref, SimpleTableDef.ref, BadgeDef.ref, StatDef.ref, MetricStatDef.ref, CodeBlockDef.ref, CodeDef.ref, KanbanDef.ref, TimelineDef.ref, AlertDef.ref, ProgressBarDef.ref, GoalDef.ref, KeyValueDef.ref, KeyValuesDef.ref, KpiDef.ref, KpisDef.ref, SplitDef.ref, StatesDef.ref, TrendDef.ref, BarsDef.ref, DistributionDef.ref, DumbbellDef.ref, IntervalsDef.ref, LeaderboardDef.ref, DonutDef.ref, SegmentedBarDef.ref, TreemapDef.ref, WaterfallDef.ref, TimeSeriesDef.ref, SmallMultiplesDef.ref, StatusTimelineDef.ref, ColumnDef.ref, ChipFilterDef.ref, DateRangeFilterDef.ref, MultiSelectFilterDef.ref, PeriodPickerDef.ref, SearchFilterDef.ref, SelectFilterDef.ref, CompareToggleDef.ref, FlowDef.ref, FunnelDef.ref, CohortsDef.ref, HeatmapDef.ref, ScatterDef.ref, Bar3DDef.ref, Scatter3DDef.ref, Surface3DDef.ref, GeoMapDef.ref, PointMapDef.ref, CaptionDef.ref, CelebrationDef.ref, CheckboxDef.ref, HtmlViewDef.ref, IconDef.ref, IconButtonDef.ref, LinkDef.ref, MarkdownDef.ref, MathDef.ref, ImageDef.ref, QuoteDef.ref, RadioGroupDef.ref, SegmentedControlDef.ref, SliderDef.ref, SpacerDef.ref, TextDef.ref, TimerDef.ref, TitleDef.ref, YouTubeDef.ref, DatePickerDef.ref, DividerDef.ref, InputDef.ref, LabelDef.ref, SelectDef.ref, TextAreaDef.ref, SvgDef.ref])).optional(),
  }),
  description: "marker replaces the bullet or number, e.g. a time or an emoji.",
  component: ListItem,
});

const ListDef = defineComponent({
  name: "List",
  props: z.object({
    items: z.array(z.union([z.string(), ListItemDef.ref])),
    marker: z.enum(["bullet", "number", "none"]).optional(),
    timeline: z.boolean().optional(),
  }),
  description: "timeline joins the markers with a line.",
  component: List,
});

const CardDef = defineComponent({
  name: "Card",
  props: z.object({
    title: z.string(),
    children: z.array(z.union([TextContentDef.ref, ButtonDef.ref, ChartDef.ref, DataChartDef.ref, DataTableDef.ref, TableDef.ref, SimpleTableDef.ref, BadgeDef.ref, StatDef.ref, MetricStatDef.ref, CodeBlockDef.ref, CodeDef.ref, KanbanDef.ref, TimelineDef.ref, AlertDef.ref, ProgressBarDef.ref, GoalDef.ref, KeyValueDef.ref, KeyValuesDef.ref, KpiDef.ref, KpisDef.ref, SplitDef.ref, StatesDef.ref, TrendDef.ref, BarsDef.ref, DistributionDef.ref, DumbbellDef.ref, IntervalsDef.ref, LeaderboardDef.ref, DonutDef.ref, SegmentedBarDef.ref, TreemapDef.ref, WaterfallDef.ref, TimeSeriesDef.ref, SmallMultiplesDef.ref, StatusTimelineDef.ref, ColumnDef.ref, ChipFilterDef.ref, DateRangeFilterDef.ref, MultiSelectFilterDef.ref, PeriodPickerDef.ref, SearchFilterDef.ref, SelectFilterDef.ref, CompareToggleDef.ref, FlowDef.ref, FunnelDef.ref, CohortsDef.ref, HeatmapDef.ref, ScatterDef.ref, Bar3DDef.ref, Scatter3DDef.ref, Surface3DDef.ref, GeoMapDef.ref, PointMapDef.ref, CaptionDef.ref, CelebrationDef.ref, CheckboxDef.ref, HtmlViewDef.ref, IconDef.ref, IconButtonDef.ref, LinkDef.ref, ListItemDef.ref, ListDef.ref, MarkdownDef.ref, MathDef.ref, ImageDef.ref, QuoteDef.ref, RadioGroupDef.ref, SegmentedControlDef.ref, SliderDef.ref, SpacerDef.ref, TextDef.ref, TimerDef.ref, TitleDef.ref, YouTubeDef.ref, DatePickerDef.ref, DividerDef.ref, InputDef.ref, LabelDef.ref, SelectDef.ref, TextAreaDef.ref, SvgDef.ref])),
  }),
  description: "A card container with a title and child components",
  component: Card,
});

const GridDef = defineComponent({
  name: "Grid",
  props: z.object({
    columns: z.number().optional(),
    children: z.array(z.union([CardDef.ref, TextContentDef.ref, ButtonDef.ref, ChartDef.ref, DataChartDef.ref, DataTableDef.ref, TableDef.ref, SimpleTableDef.ref, BadgeDef.ref, StatDef.ref, MetricStatDef.ref, CodeBlockDef.ref, CodeDef.ref, KanbanDef.ref, TimelineDef.ref, AlertDef.ref, ProgressBarDef.ref, GoalDef.ref, KeyValueDef.ref, KeyValuesDef.ref, KpiDef.ref, KpisDef.ref, SplitDef.ref, StatesDef.ref, TrendDef.ref, BarsDef.ref, DistributionDef.ref, DumbbellDef.ref, IntervalsDef.ref, LeaderboardDef.ref, DonutDef.ref, SegmentedBarDef.ref, TreemapDef.ref, WaterfallDef.ref, TimeSeriesDef.ref, SmallMultiplesDef.ref, StatusTimelineDef.ref, ColumnDef.ref, ChipFilterDef.ref, DateRangeFilterDef.ref, MultiSelectFilterDef.ref, PeriodPickerDef.ref, SearchFilterDef.ref, SelectFilterDef.ref, CompareToggleDef.ref, FlowDef.ref, FunnelDef.ref, CohortsDef.ref, HeatmapDef.ref, ScatterDef.ref, Bar3DDef.ref, Scatter3DDef.ref, Surface3DDef.ref, GeoMapDef.ref, PointMapDef.ref, CaptionDef.ref, CelebrationDef.ref, CheckboxDef.ref, HtmlViewDef.ref, IconDef.ref, IconButtonDef.ref, LinkDef.ref, ListItemDef.ref, ListDef.ref, MarkdownDef.ref, MathDef.ref, ImageDef.ref, QuoteDef.ref, RadioGroupDef.ref, SegmentedControlDef.ref, SliderDef.ref, SpacerDef.ref, TextDef.ref, TimerDef.ref, TitleDef.ref, YouTubeDef.ref, DatePickerDef.ref, DividerDef.ref, InputDef.ref, LabelDef.ref, SelectDef.ref, TextAreaDef.ref, SvgDef.ref])),
  }),
  description:
    "A multi-column layout container (columns 2-4, default 2). Use for dashboard rows of Stat tiles or side-by-side Cards.",
  component: Grid,
});

const DashboardCardDef = defineComponent({
  name: "DashboardCard",
  // Repo spec (as "Card"): content = Stat/visual nodes (CARD_CONTENT slot),
  // controls = ChipFilter/SelectFilter nodes. Cross-group refs resolved at assembly.
  props: z.object({
    title: z.string(),
    content: z.array(z.union([MetricStatDef.ref, StatDef.ref, GoalDef.ref, KeyValuesDef.ref, KpisDef.ref, ChartDef.ref, DataChartDef.ref, BarsDef.ref, DistributionDef.ref, DumbbellDef.ref, IntervalsDef.ref, LeaderboardDef.ref, DonutDef.ref, SegmentedBarDef.ref, TreemapDef.ref, WaterfallDef.ref, TimeSeriesDef.ref, SmallMultiplesDef.ref, StatusTimelineDef.ref, FlowDef.ref, FunnelDef.ref, CohortsDef.ref, HeatmapDef.ref, ScatterDef.ref, Bar3DDef.ref, Scatter3DDef.ref, Surface3DDef.ref, GeoMapDef.ref, PointMapDef.ref, TableDef.ref, DataTableDef.ref, TextContentDef.ref, MarkdownDef.ref, ListDef.ref, KanbanDef.ref, TimelineDef.ref, ProgressBarDef.ref])),
    width: widthSchema.optional(),
    subtitle: z.string().optional(),
    controls: z.array(z.union([ChipFilterDef.ref, SelectFilterDef.ref, CompareToggleDef.ref])).optional(),
  }),
  description:
    'A dashboard card: content stacks top to bottom, usually [Stat?, one visual]. Default width "half" on a 12-column grid. title says what is plotted; subtitle gives units, period or source ("Weekly · USD"). controls are this card\'s own switches, shown in its header: a ChipFilter or SelectFilter for what the card is broken down by or which metric it plots.',
  component: DashboardCard,
});

const DashRowDef = defineComponent({
  name: "Row",
  props: z.object({
    items: z.array(DashboardCardDef.ref),
    height: z
      .union([
        z.literal(240),
        z.literal(320),
        z.literal(400),
        z.literal(480),
        z.literal(560),
        z.literal(640),
      ])
      .optional(),
  }),
  description:
    "Cards side by side on a 12-column grid; their widths add up to a full row. Every card in a row is the same height, one of 240, 320, 400, 480, 560 or 640 px. Leave height out and the row sizes from its content.",
  component: Row,
});

const SectionDef = defineComponent({
  name: "Section",
  // Repo spec: rows = Kpis nodes + Row nodes (in-group refs; KpisDef is defined above).
  props: z.object({
    title: z.string(),
    rows: z.array(z.union([KpisDef.ref, DashRowDef.ref])),
    description: z.string().optional(),
  }),
  description:
    'A titled group of Kpis strips and Rows of Cards. Pass "" as title for the lead section; a Section titled "" shows no description.',
  component: Section,
});

const DashboardDef = defineComponent({
  name: "Dashboard",
  // Repo spec: children = FilterBar nodes + Section nodes. Cross-group refs are
  // resolved at central assembly; z.unknown() accepts any child node until then.
  props: z.object({
    children: z.array(z.union([FilterBarDef.ref, SectionDef.ref])),
  }),
  description: "The root.",
  component: Dashboard,
});

const BoxDef = defineComponent({
  name: "Box",
  props: z.object({
    children: z.array(z.union([TextContentDef.ref, ButtonDef.ref, ChartDef.ref, DataChartDef.ref, DataTableDef.ref, TableDef.ref, SimpleTableDef.ref, BadgeDef.ref, StatDef.ref, MetricStatDef.ref, CodeBlockDef.ref, CodeDef.ref, KanbanDef.ref, TimelineDef.ref, AlertDef.ref, ProgressBarDef.ref, GoalDef.ref, KeyValueDef.ref, KeyValuesDef.ref, KpiDef.ref, KpisDef.ref, SplitDef.ref, StatesDef.ref, TrendDef.ref, BarsDef.ref, DistributionDef.ref, DumbbellDef.ref, IntervalsDef.ref, LeaderboardDef.ref, DonutDef.ref, SegmentedBarDef.ref, TreemapDef.ref, WaterfallDef.ref, TimeSeriesDef.ref, SmallMultiplesDef.ref, StatusTimelineDef.ref, ColumnDef.ref, ChipFilterDef.ref, DateRangeFilterDef.ref, MultiSelectFilterDef.ref, PeriodPickerDef.ref, SearchFilterDef.ref, SelectFilterDef.ref, CompareToggleDef.ref, FlowDef.ref, FunnelDef.ref, CohortsDef.ref, HeatmapDef.ref, ScatterDef.ref, Bar3DDef.ref, Scatter3DDef.ref, Surface3DDef.ref, GeoMapDef.ref, PointMapDef.ref, CaptionDef.ref, CelebrationDef.ref, CheckboxDef.ref, HtmlViewDef.ref, IconDef.ref, IconButtonDef.ref, LinkDef.ref, ListItemDef.ref, ListDef.ref, MarkdownDef.ref, MathDef.ref, ImageDef.ref, QuoteDef.ref, RadioGroupDef.ref, SegmentedControlDef.ref, SliderDef.ref, SpacerDef.ref, TextDef.ref, TimerDef.ref, TitleDef.ref, YouTubeDef.ref, DatePickerDef.ref, DividerDef.ref, InputDef.ref, LabelDef.ref, SelectDef.ref, TextAreaDef.ref, SvgDef.ref, CardDef.ref, GridDef.ref])).optional(),
    direction: z.enum(["row", "col"]).optional(),
    gap: z.number().optional(),
    padding: z.number().optional(),
    background: z.string().optional(),
    radius: z.union([z.enum(["sm", "md", "lg", "xl", "full"]), z.number()]).optional(),
    border: z.boolean().optional(),
    width: z.union([z.number(), z.string()]).optional(),
    height: z.union([z.number(), z.string()]).optional(),
    flex: z.number().optional(),
    align: z.enum(["start", "center", "end", "stretch"]).optional(),
    justify: z.enum(["start", "center", "end", "between"]).optional(),
    wrap: z.boolean().optional(),
  }),
  description: "Flex container, a column by default. radius also clips the content.",
  component: Box,
});

const ColDef = defineComponent({
  name: "Col",
  props: z.object({
    children: z.array(z.union([TextContentDef.ref, ButtonDef.ref, ChartDef.ref, DataChartDef.ref, DataTableDef.ref, TableDef.ref, SimpleTableDef.ref, BadgeDef.ref, StatDef.ref, MetricStatDef.ref, CodeBlockDef.ref, CodeDef.ref, KanbanDef.ref, TimelineDef.ref, AlertDef.ref, ProgressBarDef.ref, GoalDef.ref, KeyValueDef.ref, KeyValuesDef.ref, KpiDef.ref, KpisDef.ref, SplitDef.ref, StatesDef.ref, TrendDef.ref, BarsDef.ref, DistributionDef.ref, DumbbellDef.ref, IntervalsDef.ref, LeaderboardDef.ref, DonutDef.ref, SegmentedBarDef.ref, TreemapDef.ref, WaterfallDef.ref, TimeSeriesDef.ref, SmallMultiplesDef.ref, StatusTimelineDef.ref, ColumnDef.ref, ChipFilterDef.ref, DateRangeFilterDef.ref, MultiSelectFilterDef.ref, PeriodPickerDef.ref, SearchFilterDef.ref, SelectFilterDef.ref, CompareToggleDef.ref, FlowDef.ref, FunnelDef.ref, CohortsDef.ref, HeatmapDef.ref, ScatterDef.ref, Bar3DDef.ref, Scatter3DDef.ref, Surface3DDef.ref, GeoMapDef.ref, PointMapDef.ref, CaptionDef.ref, CelebrationDef.ref, CheckboxDef.ref, HtmlViewDef.ref, IconDef.ref, IconButtonDef.ref, LinkDef.ref, ListItemDef.ref, ListDef.ref, MarkdownDef.ref, MathDef.ref, ImageDef.ref, QuoteDef.ref, RadioGroupDef.ref, SegmentedControlDef.ref, SliderDef.ref, SpacerDef.ref, TextDef.ref, TimerDef.ref, TitleDef.ref, YouTubeDef.ref, DatePickerDef.ref, DividerDef.ref, InputDef.ref, LabelDef.ref, SelectDef.ref, TextAreaDef.ref, SvgDef.ref, CardDef.ref, GridDef.ref])),
    gap: z.number().optional(),
    align: z.enum(["start", "center", "end", "stretch"]).optional(),
  }),
  description: "Vertical layout. Without gap it spaces blocks like an article.",
  component: Col,
});

const FormDef = defineComponent({
  name: "Form",
  props: z.object({
    children: z.array(z.union([TextContentDef.ref, ButtonDef.ref, ChartDef.ref, DataChartDef.ref, DataTableDef.ref, TableDef.ref, SimpleTableDef.ref, BadgeDef.ref, StatDef.ref, MetricStatDef.ref, CodeBlockDef.ref, CodeDef.ref, KanbanDef.ref, TimelineDef.ref, AlertDef.ref, ProgressBarDef.ref, GoalDef.ref, KeyValueDef.ref, KeyValuesDef.ref, KpiDef.ref, KpisDef.ref, SplitDef.ref, StatesDef.ref, TrendDef.ref, BarsDef.ref, DistributionDef.ref, DumbbellDef.ref, IntervalsDef.ref, LeaderboardDef.ref, DonutDef.ref, SegmentedBarDef.ref, TreemapDef.ref, WaterfallDef.ref, TimeSeriesDef.ref, SmallMultiplesDef.ref, StatusTimelineDef.ref, ColumnDef.ref, ChipFilterDef.ref, DateRangeFilterDef.ref, MultiSelectFilterDef.ref, PeriodPickerDef.ref, SearchFilterDef.ref, SelectFilterDef.ref, CompareToggleDef.ref, FlowDef.ref, FunnelDef.ref, CohortsDef.ref, HeatmapDef.ref, ScatterDef.ref, Bar3DDef.ref, Scatter3DDef.ref, Surface3DDef.ref, GeoMapDef.ref, PointMapDef.ref, CaptionDef.ref, CelebrationDef.ref, CheckboxDef.ref, HtmlViewDef.ref, IconDef.ref, IconButtonDef.ref, LinkDef.ref, ListItemDef.ref, ListDef.ref, MarkdownDef.ref, MathDef.ref, ImageDef.ref, QuoteDef.ref, RadioGroupDef.ref, SegmentedControlDef.ref, SliderDef.ref, SpacerDef.ref, TextDef.ref, TimerDef.ref, TitleDef.ref, YouTubeDef.ref, DatePickerDef.ref, DividerDef.ref, InputDef.ref, LabelDef.ref, SelectDef.ref, TextAreaDef.ref, SvgDef.ref, CardDef.ref, GridDef.ref])),
  }),
  description:
    "Groups fields; their values go with any @ToAssistant inside, once every field's rules pass.",
  component: Form,
});

const FieldDef = defineComponent({
  name: "Field",
  props: z.object({
    label: z.string().optional(),
    required: z.boolean().optional(),
    error: z.string().optional(),
    children: z.array(z.union([TextContentDef.ref, ButtonDef.ref, ChartDef.ref, DataChartDef.ref, DataTableDef.ref, TableDef.ref, SimpleTableDef.ref, BadgeDef.ref, StatDef.ref, MetricStatDef.ref, CodeBlockDef.ref, CodeDef.ref, KanbanDef.ref, TimelineDef.ref, AlertDef.ref, ProgressBarDef.ref, GoalDef.ref, KeyValueDef.ref, KeyValuesDef.ref, KpiDef.ref, KpisDef.ref, SplitDef.ref, StatesDef.ref, TrendDef.ref, BarsDef.ref, DistributionDef.ref, DumbbellDef.ref, IntervalsDef.ref, LeaderboardDef.ref, DonutDef.ref, SegmentedBarDef.ref, TreemapDef.ref, WaterfallDef.ref, TimeSeriesDef.ref, SmallMultiplesDef.ref, StatusTimelineDef.ref, ColumnDef.ref, ChipFilterDef.ref, DateRangeFilterDef.ref, MultiSelectFilterDef.ref, PeriodPickerDef.ref, SearchFilterDef.ref, SelectFilterDef.ref, CompareToggleDef.ref, FlowDef.ref, FunnelDef.ref, CohortsDef.ref, HeatmapDef.ref, ScatterDef.ref, Bar3DDef.ref, Scatter3DDef.ref, Surface3DDef.ref, GeoMapDef.ref, PointMapDef.ref, CaptionDef.ref, CelebrationDef.ref, CheckboxDef.ref, HtmlViewDef.ref, IconDef.ref, IconButtonDef.ref, LinkDef.ref, ListItemDef.ref, ListDef.ref, MarkdownDef.ref, MathDef.ref, ImageDef.ref, QuoteDef.ref, RadioGroupDef.ref, SegmentedControlDef.ref, SliderDef.ref, SpacerDef.ref, TextDef.ref, TimerDef.ref, TitleDef.ref, YouTubeDef.ref, DatePickerDef.ref, DividerDef.ref, InputDef.ref, LabelDef.ref, SelectDef.ref, TextAreaDef.ref, SvgDef.ref, CardDef.ref, GridDef.ref])).optional(),
  }),
  description:
    "Wraps a control in its label (with a required asterisk when required) and its validation error, shown under the field. Renders the control bare when it has neither label nor error.",
  component: Field,
});

const CarouselDef = defineComponent({
  name: "Carousel",
  props: z.object({
    children: z.array(z.union([TextContentDef.ref, ButtonDef.ref, ChartDef.ref, DataChartDef.ref, DataTableDef.ref, TableDef.ref, SimpleTableDef.ref, BadgeDef.ref, StatDef.ref, MetricStatDef.ref, CodeBlockDef.ref, CodeDef.ref, KanbanDef.ref, TimelineDef.ref, AlertDef.ref, ProgressBarDef.ref, GoalDef.ref, KeyValueDef.ref, KeyValuesDef.ref, KpiDef.ref, KpisDef.ref, SplitDef.ref, StatesDef.ref, TrendDef.ref, BarsDef.ref, DistributionDef.ref, DumbbellDef.ref, IntervalsDef.ref, LeaderboardDef.ref, DonutDef.ref, SegmentedBarDef.ref, TreemapDef.ref, WaterfallDef.ref, TimeSeriesDef.ref, SmallMultiplesDef.ref, StatusTimelineDef.ref, ColumnDef.ref, ChipFilterDef.ref, DateRangeFilterDef.ref, MultiSelectFilterDef.ref, PeriodPickerDef.ref, SearchFilterDef.ref, SelectFilterDef.ref, CompareToggleDef.ref, FlowDef.ref, FunnelDef.ref, CohortsDef.ref, HeatmapDef.ref, ScatterDef.ref, Bar3DDef.ref, Scatter3DDef.ref, Surface3DDef.ref, GeoMapDef.ref, PointMapDef.ref, CaptionDef.ref, CelebrationDef.ref, CheckboxDef.ref, HtmlViewDef.ref, IconDef.ref, IconButtonDef.ref, LinkDef.ref, ListItemDef.ref, ListDef.ref, MarkdownDef.ref, MathDef.ref, ImageDef.ref, QuoteDef.ref, RadioGroupDef.ref, SegmentedControlDef.ref, SliderDef.ref, SpacerDef.ref, TextDef.ref, TimerDef.ref, TitleDef.ref, YouTubeDef.ref, DatePickerDef.ref, DividerDef.ref, InputDef.ref, LabelDef.ref, SelectDef.ref, TextAreaDef.ref, SvgDef.ref, CardDef.ref, GridDef.ref])),
    itemWidth: z.number().optional(),
    gap: z.number().optional(),
  }),
  description:
    "Horizontal row that scrolls and snaps, each child an item itemWidth px wide (default 240): photos, cards, options, days.",
  component: Carousel,
});

const FlashcardDef = defineComponent({
  name: "Flashcard",
  props: z.object({
    front: z.union([z.string(), z.array(z.union([TextContentDef.ref, ButtonDef.ref, ChartDef.ref, DataChartDef.ref, DataTableDef.ref, TableDef.ref, SimpleTableDef.ref, BadgeDef.ref, StatDef.ref, MetricStatDef.ref, CodeBlockDef.ref, CodeDef.ref, KanbanDef.ref, TimelineDef.ref, AlertDef.ref, ProgressBarDef.ref, GoalDef.ref, KeyValueDef.ref, KeyValuesDef.ref, KpiDef.ref, KpisDef.ref, SplitDef.ref, StatesDef.ref, TrendDef.ref, BarsDef.ref, DistributionDef.ref, DumbbellDef.ref, IntervalsDef.ref, LeaderboardDef.ref, DonutDef.ref, SegmentedBarDef.ref, TreemapDef.ref, WaterfallDef.ref, TimeSeriesDef.ref, SmallMultiplesDef.ref, StatusTimelineDef.ref, ColumnDef.ref, ChipFilterDef.ref, DateRangeFilterDef.ref, MultiSelectFilterDef.ref, PeriodPickerDef.ref, SearchFilterDef.ref, SelectFilterDef.ref, CompareToggleDef.ref, FlowDef.ref, FunnelDef.ref, CohortsDef.ref, HeatmapDef.ref, ScatterDef.ref, Bar3DDef.ref, Scatter3DDef.ref, Surface3DDef.ref, GeoMapDef.ref, PointMapDef.ref, CaptionDef.ref, CelebrationDef.ref, CheckboxDef.ref, HtmlViewDef.ref, IconDef.ref, IconButtonDef.ref, LinkDef.ref, ListItemDef.ref, ListDef.ref, MarkdownDef.ref, MathDef.ref, ImageDef.ref, QuoteDef.ref, RadioGroupDef.ref, SegmentedControlDef.ref, SliderDef.ref, SpacerDef.ref, TextDef.ref, TimerDef.ref, TitleDef.ref, YouTubeDef.ref, DatePickerDef.ref, DividerDef.ref, InputDef.ref, LabelDef.ref, SelectDef.ref, TextAreaDef.ref, SvgDef.ref, CardDef.ref, GridDef.ref]))]),
    back: z.union([z.string(), z.array(z.union([TextContentDef.ref, ButtonDef.ref, ChartDef.ref, DataChartDef.ref, DataTableDef.ref, TableDef.ref, SimpleTableDef.ref, BadgeDef.ref, StatDef.ref, MetricStatDef.ref, CodeBlockDef.ref, CodeDef.ref, KanbanDef.ref, TimelineDef.ref, AlertDef.ref, ProgressBarDef.ref, GoalDef.ref, KeyValueDef.ref, KeyValuesDef.ref, KpiDef.ref, KpisDef.ref, SplitDef.ref, StatesDef.ref, TrendDef.ref, BarsDef.ref, DistributionDef.ref, DumbbellDef.ref, IntervalsDef.ref, LeaderboardDef.ref, DonutDef.ref, SegmentedBarDef.ref, TreemapDef.ref, WaterfallDef.ref, TimeSeriesDef.ref, SmallMultiplesDef.ref, StatusTimelineDef.ref, ColumnDef.ref, ChipFilterDef.ref, DateRangeFilterDef.ref, MultiSelectFilterDef.ref, PeriodPickerDef.ref, SearchFilterDef.ref, SelectFilterDef.ref, CompareToggleDef.ref, FlowDef.ref, FunnelDef.ref, CohortsDef.ref, HeatmapDef.ref, ScatterDef.ref, Bar3DDef.ref, Scatter3DDef.ref, Surface3DDef.ref, GeoMapDef.ref, PointMapDef.ref, CaptionDef.ref, CelebrationDef.ref, CheckboxDef.ref, HtmlViewDef.ref, IconDef.ref, IconButtonDef.ref, LinkDef.ref, ListItemDef.ref, ListDef.ref, MarkdownDef.ref, MathDef.ref, ImageDef.ref, QuoteDef.ref, RadioGroupDef.ref, SegmentedControlDef.ref, SliderDef.ref, SpacerDef.ref, TextDef.ref, TimerDef.ref, TitleDef.ref, YouTubeDef.ref, DatePickerDef.ref, DividerDef.ref, InputDef.ref, LabelDef.ref, SelectDef.ref, TextAreaDef.ref, SvgDef.ref, CardDef.ref, GridDef.ref]))]),
    hint: z.string().optional(),
  }),
  description:
    "Card that flips between front and back when tapped. Put several in a Carousel or Grid.",
  component: Flashcard,
});

const PopoverDef = defineComponent({
  name: "Popover",
  props: z.object({
    trigger: z.union([z.string(), z.array(z.union([TextContentDef.ref, ButtonDef.ref, ChartDef.ref, DataChartDef.ref, DataTableDef.ref, TableDef.ref, SimpleTableDef.ref, BadgeDef.ref, StatDef.ref, MetricStatDef.ref, CodeBlockDef.ref, CodeDef.ref, KanbanDef.ref, TimelineDef.ref, AlertDef.ref, ProgressBarDef.ref, GoalDef.ref, KeyValueDef.ref, KeyValuesDef.ref, KpiDef.ref, KpisDef.ref, SplitDef.ref, StatesDef.ref, TrendDef.ref, BarsDef.ref, DistributionDef.ref, DumbbellDef.ref, IntervalsDef.ref, LeaderboardDef.ref, DonutDef.ref, SegmentedBarDef.ref, TreemapDef.ref, WaterfallDef.ref, TimeSeriesDef.ref, SmallMultiplesDef.ref, StatusTimelineDef.ref, ColumnDef.ref, ChipFilterDef.ref, DateRangeFilterDef.ref, MultiSelectFilterDef.ref, PeriodPickerDef.ref, SearchFilterDef.ref, SelectFilterDef.ref, CompareToggleDef.ref, FlowDef.ref, FunnelDef.ref, CohortsDef.ref, HeatmapDef.ref, ScatterDef.ref, Bar3DDef.ref, Scatter3DDef.ref, Surface3DDef.ref, GeoMapDef.ref, PointMapDef.ref, CaptionDef.ref, CelebrationDef.ref, CheckboxDef.ref, HtmlViewDef.ref, IconDef.ref, IconButtonDef.ref, LinkDef.ref, ListItemDef.ref, ListDef.ref, MarkdownDef.ref, MathDef.ref, ImageDef.ref, QuoteDef.ref, RadioGroupDef.ref, SegmentedControlDef.ref, SliderDef.ref, SpacerDef.ref, TextDef.ref, TimerDef.ref, TitleDef.ref, YouTubeDef.ref, DatePickerDef.ref, DividerDef.ref, InputDef.ref, LabelDef.ref, SelectDef.ref, TextAreaDef.ref, SvgDef.ref, CardDef.ref, GridDef.ref]))]),
    content: z.union([z.string(), z.array(z.union([TextContentDef.ref, ButtonDef.ref, ChartDef.ref, DataChartDef.ref, DataTableDef.ref, TableDef.ref, SimpleTableDef.ref, BadgeDef.ref, StatDef.ref, MetricStatDef.ref, CodeBlockDef.ref, CodeDef.ref, KanbanDef.ref, TimelineDef.ref, AlertDef.ref, ProgressBarDef.ref, GoalDef.ref, KeyValueDef.ref, KeyValuesDef.ref, KpiDef.ref, KpisDef.ref, SplitDef.ref, StatesDef.ref, TrendDef.ref, BarsDef.ref, DistributionDef.ref, DumbbellDef.ref, IntervalsDef.ref, LeaderboardDef.ref, DonutDef.ref, SegmentedBarDef.ref, TreemapDef.ref, WaterfallDef.ref, TimeSeriesDef.ref, SmallMultiplesDef.ref, StatusTimelineDef.ref, ColumnDef.ref, ChipFilterDef.ref, DateRangeFilterDef.ref, MultiSelectFilterDef.ref, PeriodPickerDef.ref, SearchFilterDef.ref, SelectFilterDef.ref, CompareToggleDef.ref, FlowDef.ref, FunnelDef.ref, CohortsDef.ref, HeatmapDef.ref, ScatterDef.ref, Bar3DDef.ref, Scatter3DDef.ref, Surface3DDef.ref, GeoMapDef.ref, PointMapDef.ref, CaptionDef.ref, CelebrationDef.ref, CheckboxDef.ref, HtmlViewDef.ref, IconDef.ref, IconButtonDef.ref, LinkDef.ref, ListItemDef.ref, ListDef.ref, MarkdownDef.ref, MathDef.ref, ImageDef.ref, QuoteDef.ref, RadioGroupDef.ref, SegmentedControlDef.ref, SliderDef.ref, SpacerDef.ref, TextDef.ref, TimerDef.ref, TitleDef.ref, YouTubeDef.ref, DatePickerDef.ref, DividerDef.ref, InputDef.ref, LabelDef.ref, SelectDef.ref, TextAreaDef.ref, SvgDef.ref, CardDef.ref, GridDef.ref]))]),
  }),
  description:
    "Shows content in a small panel when the trigger is clicked: a definition, a source, details behind an Icon(\"info\", \"sm\"). The trigger is text or an Icon, never a Button: it is a button already.",
  component: Popover,
});

const FlexRowDef = defineComponent({
  name: "FlexRow",
  props: z.object({
    children: z.array(z.union([TextContentDef.ref, ButtonDef.ref, ChartDef.ref, DataChartDef.ref, DataTableDef.ref, TableDef.ref, SimpleTableDef.ref, BadgeDef.ref, StatDef.ref, MetricStatDef.ref, CodeBlockDef.ref, CodeDef.ref, KanbanDef.ref, TimelineDef.ref, AlertDef.ref, ProgressBarDef.ref, GoalDef.ref, KeyValueDef.ref, KeyValuesDef.ref, KpiDef.ref, KpisDef.ref, SplitDef.ref, StatesDef.ref, TrendDef.ref, BarsDef.ref, DistributionDef.ref, DumbbellDef.ref, IntervalsDef.ref, LeaderboardDef.ref, DonutDef.ref, SegmentedBarDef.ref, TreemapDef.ref, WaterfallDef.ref, TimeSeriesDef.ref, SmallMultiplesDef.ref, StatusTimelineDef.ref, ColumnDef.ref, ChipFilterDef.ref, DateRangeFilterDef.ref, MultiSelectFilterDef.ref, PeriodPickerDef.ref, SearchFilterDef.ref, SelectFilterDef.ref, CompareToggleDef.ref, FlowDef.ref, FunnelDef.ref, CohortsDef.ref, HeatmapDef.ref, ScatterDef.ref, Bar3DDef.ref, Scatter3DDef.ref, Surface3DDef.ref, GeoMapDef.ref, PointMapDef.ref, CaptionDef.ref, CelebrationDef.ref, CheckboxDef.ref, HtmlViewDef.ref, IconDef.ref, IconButtonDef.ref, LinkDef.ref, ListItemDef.ref, ListDef.ref, MarkdownDef.ref, MathDef.ref, ImageDef.ref, QuoteDef.ref, RadioGroupDef.ref, SegmentedControlDef.ref, SliderDef.ref, SpacerDef.ref, TextDef.ref, TimerDef.ref, TitleDef.ref, YouTubeDef.ref, DatePickerDef.ref, DividerDef.ref, InputDef.ref, LabelDef.ref, SelectDef.ref, TextAreaDef.ref, SvgDef.ref, CardDef.ref, GridDef.ref, PopoverDef.ref])),
    gap: z.number().optional(),
    align: z.enum(["start", "center", "end", "stretch"]).optional(),
    justify: z.enum(["start", "center", "end", "between"]).optional(),
    wrap: z.boolean().optional(),
  }),
  description: "Horizontal layout; items are vertically centered. (The intelligent-ui Row.)",
  component: FlexRow,
});

const PressableDef = defineComponent({
  name: "Pressable",
  props: z.object({
    children: z.array(z.union([TextContentDef.ref, ButtonDef.ref, ChartDef.ref, DataChartDef.ref, DataTableDef.ref, TableDef.ref, SimpleTableDef.ref, BadgeDef.ref, StatDef.ref, MetricStatDef.ref, CodeBlockDef.ref, CodeDef.ref, KanbanDef.ref, TimelineDef.ref, AlertDef.ref, ProgressBarDef.ref, GoalDef.ref, KeyValueDef.ref, KeyValuesDef.ref, KpiDef.ref, KpisDef.ref, SplitDef.ref, StatesDef.ref, TrendDef.ref, BarsDef.ref, DistributionDef.ref, DumbbellDef.ref, IntervalsDef.ref, LeaderboardDef.ref, DonutDef.ref, SegmentedBarDef.ref, TreemapDef.ref, WaterfallDef.ref, TimeSeriesDef.ref, SmallMultiplesDef.ref, StatusTimelineDef.ref, ColumnDef.ref, ChipFilterDef.ref, DateRangeFilterDef.ref, MultiSelectFilterDef.ref, PeriodPickerDef.ref, SearchFilterDef.ref, SelectFilterDef.ref, CompareToggleDef.ref, FlowDef.ref, FunnelDef.ref, CohortsDef.ref, HeatmapDef.ref, ScatterDef.ref, Bar3DDef.ref, Scatter3DDef.ref, Surface3DDef.ref, GeoMapDef.ref, PointMapDef.ref, CaptionDef.ref, CelebrationDef.ref, CheckboxDef.ref, HtmlViewDef.ref, IconDef.ref, IconButtonDef.ref, LinkDef.ref, ListItemDef.ref, ListDef.ref, MarkdownDef.ref, MathDef.ref, ImageDef.ref, QuoteDef.ref, RadioGroupDef.ref, SegmentedControlDef.ref, SliderDef.ref, SpacerDef.ref, TextDef.ref, TimerDef.ref, TitleDef.ref, YouTubeDef.ref, DatePickerDef.ref, DividerDef.ref, InputDef.ref, LabelDef.ref, SelectDef.ref, TextAreaDef.ref, SvgDef.ref, CardDef.ref, GridDef.ref, PopoverDef.ref, FlexRowDef.ref])),
    action: z.string().optional(),
    selected: z.boolean().optional(),
    padding: z.number().optional(),
    background: z.string().optional(),
    radius: z.union([z.enum(["sm", "md", "lg", "xl", "full"]), z.number()]).optional(),
  }),
  description: "Makes any content clickable, such as a tile or a swatch. Needs an action.",
  component: Pressable,
});

const StackDef = defineComponent({
  name: "Stack",
  props: z.object({
    children: z.array(z.union([TextContentDef.ref, ButtonDef.ref, ChartDef.ref, DataChartDef.ref, DataTableDef.ref, TableDef.ref, SimpleTableDef.ref, BadgeDef.ref, StatDef.ref, MetricStatDef.ref, CodeBlockDef.ref, CodeDef.ref, KanbanDef.ref, TimelineDef.ref, AlertDef.ref, ProgressBarDef.ref, GoalDef.ref, KeyValueDef.ref, KeyValuesDef.ref, KpiDef.ref, KpisDef.ref, SplitDef.ref, StatesDef.ref, TrendDef.ref, BarsDef.ref, DistributionDef.ref, DumbbellDef.ref, IntervalsDef.ref, LeaderboardDef.ref, DonutDef.ref, SegmentedBarDef.ref, TreemapDef.ref, WaterfallDef.ref, TimeSeriesDef.ref, SmallMultiplesDef.ref, StatusTimelineDef.ref, ColumnDef.ref, ChipFilterDef.ref, DateRangeFilterDef.ref, MultiSelectFilterDef.ref, PeriodPickerDef.ref, SearchFilterDef.ref, SelectFilterDef.ref, CompareToggleDef.ref, FlowDef.ref, FunnelDef.ref, CohortsDef.ref, HeatmapDef.ref, ScatterDef.ref, Bar3DDef.ref, Scatter3DDef.ref, Surface3DDef.ref, GeoMapDef.ref, PointMapDef.ref, CaptionDef.ref, CelebrationDef.ref, CheckboxDef.ref, HtmlViewDef.ref, IconDef.ref, IconButtonDef.ref, LinkDef.ref, ListItemDef.ref, ListDef.ref, MarkdownDef.ref, MathDef.ref, ImageDef.ref, QuoteDef.ref, RadioGroupDef.ref, SegmentedControlDef.ref, SliderDef.ref, SpacerDef.ref, TextDef.ref, TimerDef.ref, TitleDef.ref, YouTubeDef.ref, DatePickerDef.ref, DividerDef.ref, InputDef.ref, LabelDef.ref, SelectDef.ref, TextAreaDef.ref, SvgDef.ref, CardDef.ref, GridDef.ref, DashboardDef.ref, SectionDef.ref, DashRowDef.ref, DashboardCardDef.ref, FilterBarDef.ref, FormDef.ref, BoxDef.ref, ColDef.ref, FieldDef.ref, CarouselDef.ref, FlashcardDef.ref, PopoverDef.ref, FlexRowDef.ref, PressableDef.ref])),
  }),
  description: "Vertical layout container. Use as the root.",
  component: Stack,
});

export const library = createLibrary({
  components: [TextContentDef, ButtonDef, ChartDef, DataTableDef, BadgeDef, StatDef, CodeBlockDef, KanbanDef, TimelineDef, AlertDef, ProgressBarDef, SeriesDef, MarkerDef, ReferenceDef, BarsDef, DistributionDef, DumbbellDef, IntervalsDef, LeaderboardDef, DonutDef, SegmentedBarDef, TreemapDef, WaterfallDef, TimeSeriesDef, SmallMultiplesDef, StatusTimelineDef, ColumnDef, TableDef, ChipFilterDef, DateRangeFilterDef, MultiSelectFilterDef, PeriodPickerDef, SearchFilterDef, SelectFilterDef, FilterBarDef, FlowDef, FunnelDef, CohortsDef, HeatmapDef, ScatterDef, Bar3DDef, Scatter3DDef, Surface3DDef, GeoMapDef, PointMapDef, GoalDef, KeyValueDef, KeyValuesDef, KpiDef, KpisDef, ProgressDef, SplitDef, MetricStatDef, StatesDef, TrendDef, CaptionDef, CelebrationDef, CheckboxDef, CodeDef, HtmlViewDef, IconDef, IconButtonDef, LinkDef, MarkdownDef, MathDef, ImageDef, QuoteDef, RadioGroupDef, SegmentedControlDef, SliderDef, SpacerDef, TextDef, TimerDef, TitleDef, YouTubeDef, CompareToggleDef, DatePickerDef, DividerDef, InputDef, LabelDef, SelectDef, TextAreaDef, SimpleTableDef, DataChartDef, RectDef, CircleDef, EllipseDef, LineDef, PathDef, PolygonDef, PolylineDef, SvgTextDef, GDef, SvgDef, ListItemDef, ListDef, CardDef, GridDef, DashboardCardDef, DashRowDef, SectionDef, DashboardDef, BoxDef, ColDef, FormDef, FieldDef, CarouselDef, FlashcardDef, PopoverDef, FlexRowDef, PressableDef, StackDef],
  root: "Stack",
});

export const promptOptions: PromptOptions = {
  additionalRules: [
    "Always use Stack as the root component.",
    "Group related content in Card components with descriptive titles.",
    "Use TextContent for all text output. You can use markdown within the text string.",
    "Use Button for suggested follow-up actions the user might want to take.",
    "For multi-section responses, use multiple Card components inside the root Stack.",
    "Prefer using references for readability and better streaming performance.",
    "Keep TextContent strings focused — use multiple TextContent components for different paragraphs or points.",
    "Never nest Stack inside Stack directly.",
    "Use Chart for data visualization. Choose bar for comparisons, line for trends, pie/doughnut for proportions.",
    "Chart labels and values arrays must have the same length.",
    "Use DataTable for structured rows (findings, results, inventories) instead of listing them in text.",
    "Use Stat tiles inside a Grid for dashboard summaries and headline numbers.",
    "Use Badge for severity and status labels (Critical=danger, High=warning, Medium=info, Low=neutral, Fixed=success).",
    "Use Alert only for the single most important warning or finding in a response.",
    "Use CodeBlock for commands, code, config, and raw output — never inline them in TextContent.",
    "Use Kanban for project or pipeline status, Timeline for ordered events, ProgressBar for coverage or completion percentages.",
    "For analytics dashboards, use the Dashboard family: a Dashboard holding a FilterBar and Sections; Kpis strips of Kpi tiles for headline numbers; Rows of DashboardCards, each card holding one visual (TimeSeries, Bars, Donut, Table, Leaderboard). Numbers take format presets (currency-compact, percent, number) and a previous value for change vs last period.",
    "Use Table for rich dashboard data grids (typed columns: number, delta, badge, sparkline, progress, person); DataTable for simple string grids; SimpleTable when cells contain components like Badge.",
    "For forms, use Form with labelled controls: Input, TextArea, Select, DatePicker, Checkbox, RadioGroup, SegmentedControl, Slider. Wrap a control in Field when it needs a label plus an error line.",
    "For general prose answers, Text, Title, Caption and Markdown are available alongside TextContent; use Quote for quotations and List for bullet or numbered lists.",
    "Add a CompareToggle only when several visuals in the same dashboard carry previous-period data.",
    "Data fidelity is absolute: when the user attaches data, every number must come from it. Never round away detail, invent rows, or silently substitute sample values. If a metric cannot be computed, say so in a Caption.",
    "Every Kpi tile needs a label, a value, a format preset and — when the data supports it — a previous value so the change can be shown. Short hints explain the metric, not the number.",
    "Hierarchy: headline KPIs first, then the primary trend or comparison, then detail tables. A reader should understand the top of the dashboard in five seconds.",
    "Give every card a specific, human title (\"Revenue vs. expenses, last 12 months\") instead of a generic one (\"Chart\"). Subtitles carry units, period and filters.",
    "Never repeat the same figure in a KPI, a chart label and a sentence. Choose the clearest single place, and use prose for meaning rather than restating numbers.",
    "Charts need a reason: comparison across categories → Bars; change over time → TimeSeries or Line; composition → Donut or SegmentedBar; ranking → Leaderboard; correlation → Scatter. Do not use a pie for more than six slices.",
    "Tables are for records, not decoration: cap them at the 8–12 most relevant rows, sort by what matters, and use typed columns (number, delta, badge, progress, person).",
    "Write in the user's language and domain vocabulary. Use sentence case. No filler openers like \"Here is\" or \"Sure\" — start with the most useful content.",
    "One insight beats five. Close with the single most important movement, its likely cause if the data shows one, and the next action. Keep it under 30 words.",
    "Accessibility: pair colour with a label or icon for status; keep labels legible at small sizes; never rely on colour alone to convey good/bad.",
    "Prefer fewer, larger, better-composed sections over many tiny cards. If a section has one number and no context, merge it into a neighbour.",
  ],
  examples: [
    `User: Summarize the security scan of my site

s1 = Stat("Hosts scanned", "12", "+2 this week", "info")
s2 = Stat("Open findings", "7", "-3 since last scan", "warning")
s3 = Stat("Critical", "1", "needs action", "danger")
g = Grid(3, [s1, s2, s3])
a = Alert("danger", "Critical: exposed admin panel", "An admin login page is reachable from the public internet without rate limiting.")
t = DataTable("Findings", ["Severity", "Finding", "Host"], [["Critical", "Exposed admin panel", "shop.example.com"], ["High", "Missing security headers", "shop.example.com"], ["Medium", "Cookie without Secure flag", "blog.example.com"]])
note = TextContent("Start with the admin panel: put it behind the VPN or add IP allow-listing, then re-scan.")
card = Card("Scan summary", [a, t, note])
root = Stack([g, card])`,
    `User: Where does the website project stand?

k = Kanban([{title: "To Do", items: ["Write launch post", "Book photographer"]}, {title: "Doing", items: ["Homepage redesign", "Payment setup"]}, {title: "Done", items: ["Domain connected", "Logo final"]}])
p = ProgressBar("Overall completion", 62, "info")
tl = Timeline([{time: "Mon", title: "Kickoff", detail: "Scope locked with the client."}, {time: "Wed", title: "Design approved", detail: "Homepage mock signed off."}, {time: "Fri", title: "Payments live", detail: "Checkout tested end to end."}])
card = Card("Project status", [p, tl])
root = Stack([k, card])`,
    `User: What is Svelte?

t1 = TextContent("Svelte is a modern JavaScript framework that shifts work from the browser to a compile step. Unlike React or Vue, Svelte compiles your components into efficient imperative code that directly manipulates the DOM.")
t2 = TextContent("**No virtual DOM** — Svelte updates the DOM surgically when state changes, resulting in excellent runtime performance.")
t3 = TextContent("**Less boilerplate** — Svelte's syntax is concise and intuitive, letting you write less code to achieve the same results.")
t4 = TextContent("**Built-in reactivity** — Simple variable assignments trigger UI updates. No hooks or special APIs needed.")
intro = Card("What is Svelte?", [t1])
features = Card("Key Features", [t2, t3, t4])
cta = Button("Tell me about Svelte 5")
root = Stack([intro, features, cta])`,
    `User: What's the weather like?

t1 = TextContent("I can look up the current weather for any city. Just tell me which location you're interested in!")
card = Card("Weather Lookup", [t1])
b1 = Button("Weather in New York")
b2 = Button("Weather in Tokyo")
root = Stack([card, b1, b2])`,
    `User: Show me the top 5 programming languages by popularity

root = Stack([card, cta])
chart = Chart("Programming Language Popularity", "bar", ["Python", "JavaScript", "Java", "C++", "TypeScript"], [30, 25, 18, 12, 10], "% Market Share")
t1 = TextContent("Python leads with 30% market share, driven by AI/ML adoption. JavaScript remains dominant for web development at 25%.")
card = Card("Language Trends", [chart, t1])
cta = Button("Compare Python vs JavaScript")`,
    `User: Show me the SaaS metrics dashboard

f = FilterBar([PeriodPicker("30d", [{value: "7d", label: "7D"}, {value: "30d", label: "30D"}, {value: "90d", label: "90D"}]), SelectFilter("all", [{value: "all", label: "All plans"}, {value: "pro", label: "Pro"}], "Plan")])
k = Kpis([Kpi("MRR", 128400, "currency-compact", 119200, "up", "Monthly recurring revenue"), Kpi("Active users", 8430, "number", 8105, "up"), Kpi("Churn", 2.1, "percent", 2.4, "down")])
ts = TimeSeries(["W1", "W2", "W3", "W4"], [{name: "Signups", values: [820, 910, 870, 1020]}], "area", "number")
lb = Leaderboard(["Organic", "Paid", "Referral"], [4120, 2980, 1330], "number", [3900, 3100, 1100])
c1 = DashboardCard("Signups trend", [ts], "half", "Weekly")
c2 = DashboardCard("Top channels", [lb], "half")
r = Row([c1, c2])
s = Section("Overview", [k, r])
d = Dashboard([f, s])
root = Stack([d])`,
    `User: Build a signup form for the beta

f = Form([Input("", "Full name", "text", "Jane Cooper"), Input("", "Email", "text", "jane@example.com"), Select("starter", [{value: "starter", label: "Starter"}, {value: "pro", label: "Pro"}], "Plan"), Checkbox(false, "Email me product updates"), TextArea("", "Anything we should know?", "Optional notes", 3), Button("Request invite")])
card = Card("Beta signup", [f])
root = Stack([card])`,
  ],
};
