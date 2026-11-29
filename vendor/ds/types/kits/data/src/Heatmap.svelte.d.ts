export * from "./core/heatmap";
import type { HeatmapContract } from "./core/contracts/heatmap";
interface Props extends HeatmapContract {
    /** Extra classes, merged onto the chart's root `figure`. */
    class?: string;
}
declare const Heatmap: import("svelte").Component<Props, {}, "">;
type Heatmap = ReturnType<typeof Heatmap>;
export default Heatmap;
