export type { VisualizationSize, VisualizationSeries } from "./visualization";
export type { ScatterPoint, ScatterPoint as QuadrantPoint } from "./scatter";
export type { ScatterScale, ScatterRegion } from "./core/scatter-analysis";
import type { QuadrantContract } from "./core/contracts/quadrant";
interface Props extends QuadrantContract {
    /** Reports selection for application-owned filtering or detail navigation. */
    onselectedchange?: (id: string) => void;
    /** Extra classes on the outer figure. */
    class?: string;
}
declare const Quadrant: import("svelte").Component<Props, {}, "selected">;
type Quadrant = ReturnType<typeof Quadrant>;
export default Quadrant;
