import { type Snippet } from "svelte";
import { type ChartSize, type ChartHeight, type ChartLayout, type ChartReadout, type ChartTimestamp } from "../chart";
import { type CompositeModel, type CompositeAxis, type CompositeX } from "../core/composite-chart";
import type { ChartLoading } from "../chart-loading";
interface Props {
    model: CompositeModel;
    layoutMode: ChartLayout;
    readoutMode: ChartReadout;
    label: string;
    orientation: "vertical" | "horizontal";
    primaryAxis?: CompositeAxis;
    secondaryAxis?: CompositeAxis;
    formatX?: (value: CompositeX) => string;
    presentation: "full" | "minimal";
    legend: "compact" | "hidden";
    interactive: boolean;
    hiddenSeries: readonly string[];
    activeX?: ChartTimestamp | null;
    onactivechange: (timestamp: number | null) => void;
    ontoggle: (id: string) => void;
    size?: ChartSize;
    height?: ChartHeight;
    fill?: boolean;
    loading: ChartLoading;
    actions?: Snippet;
}
declare const CompositeChartPanel: import("svelte").Component<Props, {}, "">;
type CompositeChartPanel = ReturnType<typeof CompositeChartPanel>;
export default CompositeChartPanel;
