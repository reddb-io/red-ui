export type { VisualizationSize, VisualizationSeries } from "./visualization";
export type { MatrixAxis, MatrixCell } from "./matrix-heatmap";
import type { MatrixHeatmapContract } from "./core/contracts/matrixheatmap";
interface Props extends MatrixHeatmapContract {
    /** Reports selection for application-owned filtering or detail navigation. */
    onselectedchange?: (id: string) => void;
    /** Extra classes on the outer figure. */
    class?: string;
}
declare const MatrixHeatmap: import("svelte").Component<Props, {}, "selected">;
type MatrixHeatmap = ReturnType<typeof MatrixHeatmap>;
export default MatrixHeatmap;
