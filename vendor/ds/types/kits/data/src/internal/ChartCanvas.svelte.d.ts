import type { ComponentProps, Snippet } from "svelte";
import { ChartCore as Chart } from "layerchart/svg";
type $$ComponentProps = {
    width: number;
    height: number;
    label: string;
    data?: ComponentProps<typeof Chart>["data"];
    padding?: number | {
        left: number;
        right: number;
        top: number;
        bottom: number;
    };
    children: Snippet;
};
declare const ChartCanvas: import("svelte").Component<$$ComponentProps, {}, "">;
type ChartCanvas = ReturnType<typeof ChartCanvas>;
export default ChartCanvas;
