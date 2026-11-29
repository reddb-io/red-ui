export type { VisualizationSize, VisualizationSeries } from "./visualization";
export type { WaterfallStep } from "./waterfall";
import type { WaterfallContract } from "./core/contracts/waterfall";
interface Props extends WaterfallContract {
    /** Reports selection for application-owned filtering or detail navigation. */
    onselectedchange?: (id: string) => void;
    /** Extra classes on the outer figure. */
    class?: string;
}
declare const Waterfall: import("svelte").Component<Props, {}, "selected">;
type Waterfall = ReturnType<typeof Waterfall>;
export default Waterfall;
