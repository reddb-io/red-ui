import { type ChartHeight, type ChartLayout, type ChartReadout, type ChartSize } from "./chart";
/** Native adapters share one container-query and Density-aware chart layout. */
export declare const chartSurface: import("tailwind-variants").TVReturnType<{
    fill: {
        true: "h-full";
        false: "";
    };
}, undefined, "@container/chart group/chart relative flex min-h-[var(--reddb-chart-room,0px)] min-w-0 grow-[var(--reddb-chart-grow,0)] flex-col", {
    fill: {
        true: "h-full";
        false: "";
    };
}, undefined, import("tailwind-variants").TVReturnTypeLike<{
    fill: {
        true: "h-full";
        false: "";
    };
}, undefined>>;
/**
 * Where a chart writes the inspected values. By default the tooltip holds them and the drawing
 * keeps the room; `inline` adds a line under the plot, `overlay` a box in its corner that stands
 * in for the tooltip. The explorer's accessible value never changes.
 */
export declare function chartReadout(mode: ChartReadout, line: string): string;
/** Default height before measurement; explicit size or height always wins. */
export declare function chartRows(layout: ChartLayout, legacyRows: number, size?: ChartSize): number;
/** CSS reserves the drawing before the optional engine is loaded, including in SSR. */
export declare function chartHeightStyle(layout: ChartLayout, legacyRows: number, size?: ChartSize, height?: ChartHeight): string | undefined;
/**
 * A panel drawn over the whole window (VizFrame, expanded) offers its charts that
 * room, whatever height they were given: the chart is at least as tall as the
 * panel's stage, and its drawing takes what the readings and the legend leave.
 */
export declare const chartRoom = "min-h-[var(--reddb-chart-room,0px)] grow-[var(--reddb-chart-grow,0)]";
/** The drawing's part of it, on every box between the chart and its plot. */
export declare const chartGrow = "grow-[var(--reddb-chart-grow,0)]";
/** Small containers use six rows; wider surfaces keep the caller's normal geometry. */
export declare function chartAdaptiveHeight(layout: ChartLayout, legacyRows: number, size?: ChartSize, height?: ChartHeight): string;
