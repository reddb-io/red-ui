export type { StripMetric } from "./core/contracts/metricstrip";
import type { MetricStripContract } from "./core/contracts/metricstrip";
interface Props extends MetricStripContract {
    /** Additional root classes. */
    class?: string;
}
declare const MetricStrip: import("svelte").Component<Props, {}, "">;
type MetricStrip = ReturnType<typeof MetricStrip>;
export default MetricStrip;
