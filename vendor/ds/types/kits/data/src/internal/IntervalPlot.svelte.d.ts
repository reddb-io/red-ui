import type { IntervalPlotContract } from "../core/contracts/intervalplot";
interface Props extends IntervalPlotContract {
    onselectedchange?: (id: string) => void;
    class?: string;
    oncollapsedchange?: (ids: readonly string[]) => void;
}
declare const IntervalPlot: import("svelte").Component<Props, {}, "selected" | "collapsed">;
type IntervalPlot = ReturnType<typeof IntervalPlot>;
export default IntervalPlot;
