import type { MetricChartContract } from "./core/contracts/metricchart";
interface Props extends MetricChartContract {
    /** Reports opening and closing the expanded view. */
    onexpandedchange?: (open: boolean) => void;
    /** Reports legend changes from either view. */
    onhiddenserieschange?: (ids: readonly string[]) => void;
    /** Reports linked inspection as an epoch timestamp, or null to clear it. */
    onactivexchange?: (value: number | null) => void;
    /** Extra classes merged on the metric surface. */
    class?: string;
}
declare const MetricChart: import("svelte").Component<Props, {}, "expanded" | "activeX" | "hiddenSeries">;
type MetricChart = ReturnType<typeof MetricChart>;
export default MetricChart;
