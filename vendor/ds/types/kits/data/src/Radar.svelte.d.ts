export type { VisualizationSize, VisualizationSeries } from "./visualization";
export type { RadarAxis, RadarSeries } from "./radar";
import type { RadarContract } from "./core/contracts/radar";
interface Props extends RadarContract {
    /** Reports selection for application-owned filtering or detail navigation. */
    onselectedchange?: (id: string) => void;
    /** Extra classes on the outer figure. */
    class?: string;
}
declare const Radar: import("svelte").Component<Props, {}, "selected">;
type Radar = ReturnType<typeof Radar>;
export default Radar;
