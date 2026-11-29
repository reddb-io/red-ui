export type { TimeInterval } from "./intervals";
export type { VisualizationSize } from "./visualization";
import type { TraceWaterfallContract } from "./core/contracts/tracewaterfall";
interface Props extends TraceWaterfallContract {
    /** Reports expanded or collapsed hierarchy state. */
    oncollapsedchange?: (ids: readonly string[]) => void;
    /** Reports selection for application-owned filtering or detail navigation. */
    onselectedchange?: (id: string) => void;
    /** Extra classes on the outer figure. */
    class?: string;
}
declare const TraceWaterfall: import("svelte").Component<Props, {}, "selected" | "collapsed">;
type TraceWaterfall = ReturnType<typeof TraceWaterfall>;
export default TraceWaterfall;
