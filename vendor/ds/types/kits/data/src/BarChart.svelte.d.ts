export type { BarCategory, BarSeries } from "./core/bar-chart";
import type { Snippet } from "svelte";
import { type BarCategory } from "./core/bar-chart";
import type { BarChartContract } from "./core/contracts/barchart";
interface Props extends BarChartContract {
    /** Optional noninteractive category identity, such as an avatar and name, displayed below the plot. */
    category?: Snippet<[BarCategory]>;
    /** Reports series visibility changes. */
    onhiddenserieschange?: (ids: readonly string[]) => void;
    /** Reports opening or dismissing the maximized plot. */
    onexpandedchange?: (expanded: boolean) => void;
    /** Reports linked sample inspection. */
    onactivexchange?: (value: number | null) => void;
    /** Extra classes on the chart. */
    class?: string;
}
declare const BarChart: import("svelte").Component<Props, {}, "expanded" | "activeX" | "hiddenSeries">;
type BarChart = ReturnType<typeof BarChart>;
export default BarChart;
