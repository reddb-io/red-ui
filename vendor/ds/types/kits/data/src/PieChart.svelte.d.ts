export type { PieSlice, DonutReading } from "./core/circular-chart";
import type { PieChartContract } from "./core/contracts/piechart";
interface Props extends PieChartContract {
    /** Reports slice selection or clearing to the application. */
    onselectedchange?: (id: string | null) => void;
    /** Reports opening or dismissing the expanded view. */
    onexpandedchange?: (expanded: boolean) => void;
    /** Extra classes on the figure. */
    class?: string;
}
declare const PieChart: import("svelte").Component<Props, {}, "selected" | "expanded">;
type PieChart = ReturnType<typeof PieChart>;
export default PieChart;
