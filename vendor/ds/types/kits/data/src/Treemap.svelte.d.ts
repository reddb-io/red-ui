export type { VisualizationSize, VisualizationSeries } from "./visualization";
export type { TreemapNode } from "./treemap";
import type { TreemapContract } from "./core/contracts/treemap";
interface Props extends TreemapContract {
    /** Reports selection for application-owned filtering or detail navigation. */
    onselectedchange?: (id: string) => void;
    /** Extra classes on the outer figure. */
    class?: string;
}
declare const Treemap: import("svelte").Component<Props, {}, "selected">;
type Treemap = ReturnType<typeof Treemap>;
export default Treemap;
