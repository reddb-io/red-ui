export type { PieSlice, DonutReading } from "./core/circular-chart";
import type { Snippet } from "svelte";
import type { DonutReading } from "./core/circular-chart";
import type { DonutChartContract } from "./core/contracts/donutchart";
interface Props extends DonutChartContract {
    /** Noninteractive center; receives total and selected contribution. */
    center?: Snippet<[DonutReading]>;
    /** Reports slice selection or clearing to the application. */
    onselectedchange?: (id: string | null) => void;
    /** Reports opening or dismissing the expanded view. */
    onexpandedchange?: (expanded: boolean) => void;
    /** Extra classes on the figure. */
    class?: string;
}
declare const DonutChart: import("svelte").Component<Props, {}, "selected" | "expanded">;
type DonutChart = ReturnType<typeof DonutChart>;
export default DonutChart;
