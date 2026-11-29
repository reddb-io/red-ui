export type { CompositeX, CompositePoint, CandlePoint, CompositeChartSeries, CompositeValueSeries, CompositeCandleSeries, CompositeAxis, CompositeReference } from "./core/composite-chart";
export type { ChartSize, ChartSeries, ChartLayout, ChartReadout, ChartHeight, ChartTimestamp, ChartTimeRange } from "./chart";
export type { ChartLoading } from "./chart-loading";
import type { CompositeChartContract } from "./core/contracts/compositechart";
interface Props extends CompositeChartContract {
    /** Reports legend visibility changes from either presentation. */
    onhiddenserieschange?: (ids: readonly string[]) => void;
    /** Reports linked inspection as an epoch timestamp, or null to clear it. */
    onactivexchange?: (value: number | null) => void;
    /** Reports maximization and dismissal. */
    onexpandedchange?: (expanded: boolean) => void;
    /** Extra classes on the chart's outer surface. */
    class?: string;
}
declare const CompositeChart: import("svelte").Component<Props, {}, "expanded" | "activeX" | "hiddenSeries">;
type CompositeChart = ReturnType<typeof CompositeChart>;
export default CompositeChart;
