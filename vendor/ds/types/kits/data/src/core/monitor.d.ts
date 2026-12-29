import type { IconGlyph } from "@reddb-io/design-system/base";
import { type TimeSeriesDataset, type TimeSeriesPoint } from "../time-series";
import type { ChartPalette, ColorToken } from "./chart-color";
import { type ChartSeries, type ChartSize } from "../chart";
export interface MonitorOptions {
    /** Choose a compact card, a numeric inspector or a full activity plot. */
    view: "sparkline" | "inspector" | "activity";
    /** Keep the title pinned and scroll the readings, or truncate them in place. Default scroll. */
    legendOverflow?: "scroll" | "truncate";
    /** Optional leading glyph. The chart title remains visible. */
    titleIcon?: IconGlyph;
    /** Replace visible series names by glyphs keyed by dataset id. Keep full labels for inspection. */
    icons?: Readonly<Record<string, IconGlyph>>;
    /** Replace the visible count label with this glyph. */
    countIcon?: IconGlyph;
    /** Shared unit printed once above the numeric axis or next to each card reading. */
    unit?: string;
    /** Count of units per timestamp. Gaps are not filled with adjacent observations. */
    counts?: readonly TimeSeriesPoint[];
    /** Name of a count, e.g. Devices. */
    countLabel?: string;
    /** Optional count layer. Separate reserves its own lane. */
    placement?: "overlay" | "separate" | "only" | "off";
    /** Latest number of unique timestamps to render, default 31 for cards. */
    window?: number;
    /** Show a local pause control. Supply fresh immutable data to resume. */
    showPause?: boolean;
    /** Print the inspected timestamp in the footer. */
    showTime?: boolean;
    /** Show elapsed seconds since the selected sample. Timestamps must be epoch milliseconds. */
    showAge?: boolean;
    /** Override the wall clock, e.g. for a replay. */
    now?: number;
    /** Optional translated pair for the pause and resume controls. */
    pauseLabels?: readonly [string, string];
}
/** The plot's height in md controls: the chart's `size`, or its view's own. */
export declare function monitorRows(view: MonitorOptions["view"], size?: ChartSize): number;
/** Numeric scale for compact, nonnegative metrics. */
export declare function monitorScale(peak: number): {
    step: number;
    max: number;
};
/** Round values with room for their labels: the scale's own steps when they fit, or wider ones. */
export declare function monitorTicks(domain: readonly [number, number], step: number, height: number): number[];
/** Unit cells hold their sample until the next one. Bound geometry by available pixels. */
export declare function squareColumns(samples: readonly {
    devices: number;
}[], pitch: number, repeat: number, stride?: number): {
    count: number;
    path: string;
}[];
export declare function monitorFrame(data: readonly TimeSeriesDataset[] | readonly TimeSeriesPoint[], options: MonitorOptions, label: string, role: ChartSeries, palette?: ChartPalette, color?: ColorToken): {
    samples: number[];
    domain: [number, number];
    datasets: {
        data: TimeSeriesPoint[];
        samples: Map<number, number>;
        paint: string;
        id: string;
        label: string;
        shape?: "step" | "linear" | "smooth";
        dashed?: boolean;
        series?: ChartSeries;
        color?: ColorToken;
    }[];
    counts: Map<number, number>;
    low: number;
    scale: {
        step: number;
        max: number;
    };
};
export type MonitorFrame = ReturnType<typeof monitorFrame>;
/** Both adapters use the original timestamp for inspection, even on stepped curves. */
export declare function monitorGeometry(frame: MonitorFrame, options: MonitorOptions, width: number, height: number, bounds?: readonly [number, number]): {
    card: boolean;
    placement: "overlay" | "off" | "separate" | "only";
    separate: boolean;
    y: [number, number];
    ticks: {
        value: number;
        fraction: number;
    }[];
    columns: {
        sample: number;
        x: number;
        count: number;
        path: string;
    }[];
    lane: number;
    pitch: number;
    gap: number;
    total: number;
    domain: [number, number];
};
export declare function monitorIndex(samples: number[], x: number | null): number;
export declare function monitorTime(timestamp: number | Date): string;
export declare function monitorAge(now: number, timestamp: number): number;
export declare function monitorRead(frame: MonitorFrame, timestamp: number, format: (value: number) => string): {
    id: string;
    label: string;
    paint: string;
    dashed: boolean | undefined;
    value: string;
}[];
