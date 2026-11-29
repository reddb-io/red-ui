export * from "./core/histogram";
import type { HistogramContract } from "./core/contracts/histogram";
interface Props extends HistogramContract {
    /** Extra classes, merged onto the chart's root `figure`. */
    class?: string;
}
declare const Histogram: import("svelte").Component<Props, {}, "">;
type Histogram = ReturnType<typeof Histogram>;
export default Histogram;
