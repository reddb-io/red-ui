import { type MonitorOptions } from "../core/monitor";
import type { TimeSeriesContract } from "../core/contracts/timeseries";
type $$ComponentProps = TimeSeriesContract & {
    monitor: MonitorOptions;
    class?: string;
    active: number | null;
    onchange: (x: number | null) => void;
};
declare const Monitor: import("svelte").Component<$$ComponentProps, {}, "">;
type Monitor = ReturnType<typeof Monitor>;
export default Monitor;
