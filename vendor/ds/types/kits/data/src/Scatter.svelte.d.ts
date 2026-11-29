export type { VisualizationSize, VisualizationSeries } from "./visualization";
export type { ScatterPoint } from "./scatter";
export type { ScatterScale, ScatterRegion } from "./core/scatter-analysis";
import type { ScatterContract } from "./core/contracts/scatter";
interface Props extends ScatterContract {
    /** Reports selection for application-owned filtering or detail navigation. */
    onselectedchange?: (id: string) => void;
    /** Extra classes on the outer figure. */
    class?: string;
}
declare const Scatter: import("svelte").Component<Props, {}, "selected">;
type Scatter = ReturnType<typeof Scatter>;
export default Scatter;
