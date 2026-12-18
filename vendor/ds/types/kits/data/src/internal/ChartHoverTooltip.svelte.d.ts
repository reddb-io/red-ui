import { type ChartTooltipPayload } from "../core/chart-tooltip";
interface Props {
    payload: ChartTooltipPayload | null;
}
declare const ChartHoverTooltip: import("svelte").Component<Props, {}, "">;
type ChartHoverTooltip = ReturnType<typeof ChartHoverTooltip>;
export default ChartHoverTooltip;
