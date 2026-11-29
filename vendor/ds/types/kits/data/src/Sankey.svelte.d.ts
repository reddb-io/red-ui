export type { VisualizationSize, VisualizationSeries } from "./visualization";
export type { SankeyData, SankeyNode, SankeyLink } from "./sankey";
import type { SankeyContract } from "./core/contracts/sankey";
interface Props extends SankeyContract {
    /** Reports selection for application-owned filtering or detail navigation. */
    onselectedchange?: (id: string) => void;
    /** Extra classes on the outer figure. */
    class?: string;
}
declare const Sankey: import("svelte").Component<Props, {}, "selected">;
type Sankey = ReturnType<typeof Sankey>;
export default Sankey;
