export type { CandlePoint, CompositeValueSeries, CompositeAxis, CompositeReference } from "./core/composite-chart";
export type { ChartSeries, ChartSize, ChartLayout, ChartReadout, ChartHeight, ChartTimestamp, ChartTimeRange } from "./chart";
import type { CandlestickContract } from "./core/contracts/candlestick";
interface Props extends CandlestickContract {
    /** Reports legend visibility changes from either presentation. */
    onhiddenserieschange?: (ids: readonly string[]) => void;
    /** Reports linked inspection as an epoch timestamp, or null to clear it. */
    onactivexchange?: (value: number | null) => void;
    /** Reports maximization and dismissal. */
    onexpandedchange?: (expanded: boolean) => void;
    /** Extra classes on the chart's outer surface. */
    class?: string;
}
declare const Candlestick: import("svelte").Component<Props, {}, "expanded" | "activeX" | "hiddenSeries">;
type Candlestick = ReturnType<typeof Candlestick>;
export default Candlestick;
