export type { VisualizationSize, VisualizationSeries } from "./visualization";
export type { ExplodedLayer } from "./exploded-layers";
import type { ExplodedLayersContract } from "./core/contracts/explodedlayers";
interface Props extends ExplodedLayersContract {
    /** Reports selection for application-owned filtering or detail navigation. */
    onselectedchange?: (id: string) => void;
    /** Extra classes on the outer figure. */
    class?: string;
}
declare const ExplodedLayers: import("svelte").Component<Props, {}, "selected">;
type ExplodedLayers = ReturnType<typeof ExplodedLayers>;
export default ExplodedLayers;
