import { type ChartPalette, type ColorToken } from "./core/chart-color";
import { type TimeAxis } from "./core/time-axis";
import { type ChartSeries } from "./chart";
export interface TimeSeriesPoint {
    x: number | Date;
    /** The reading. A value that is not finite, such as `NaN`, is a missing sample: its time stays on the axis and the drawing leaves a gap there. */
    y: number;
}
/** One named measurement on a shared time and value scale. */
export interface TimeSeriesDataset {
    /** Stable identity: visibility follows this id when data is refreshed or reordered. */
    id: string;
    /** Visible legend name. */
    label: string;
    /** Points in this measurement; missing timestamps are not interpolated in the readout. */
    data: readonly TimeSeriesPoint[];
    /** Optional line interpolation, independent of the other datasets. */
    shape?: "step" | "linear" | "smooth";
    /** Render this line with short dashes. */
    dashed?: boolean;
    /** DS Series Role. Explicit role; omitted roles use the automatic 10/40 palette. */
    series?: ChartSeries;
    /** Explicit color custom-property name, overriding a palette entry. */
    color?: ColorToken;
}
export interface ResolvedTimeSeries extends TimeSeriesDataset {
    paint: string;
    /** The readings by time, without the missing ones. */
    samples: ReadonlyMap<number, number>;
}
/** Whether a sample has a reading. */
export declare const timeSeriesDefined: (point: {
    y: number;
}) => boolean;
/** Samples with a gap on both sides. A line has no length there, so they are drawn as dots. */
export declare function timeSeriesLone<Point>(points: readonly Point[], defined: (point: Point) => boolean): Point[];
export declare function timeSeriesDatasets(data: readonly TimeSeriesPoint[] | readonly TimeSeriesDataset[], label: string, series: ChartSeries, palette?: ChartPalette): ResolvedTimeSeries[];
export declare function timeSeriesSamples(datasets: readonly TimeSeriesDataset[]): (number | Date)[];
export declare function nearestTimeIndex(samples: readonly (number | Date)[], value: number): number;
export declare function timeSeriesDomain(samples: readonly (number | Date)[]): [number, number];
export declare function formatTimeSample(value: number | Date): string;
/** Round times for a date axis, or observed ones where none stand; numeric coordinates keep the scale's native ticks. */
export declare function timeSeriesAxis(samples: readonly (number | Date)[], domain: readonly [number, number], width: number, formatX?: (value: number | Date) => string, columns?: boolean): TimeAxis | undefined;
/** Explicit value bounds stay exact; an area must retain its zero baseline. */
export declare function timeSeriesValueDomain(domain: readonly [number, number] | undefined, area: boolean): [number, number] | undefined;
/**
 * The one value scale the axis, the lines and every overlay read. Declared bounds stay
 * exact; measured ones open to the nearest round step, so no peak touches the edge.
 */
export declare function timeSeriesScale(declared: [number, number] | undefined, measured: readonly number[], format: (value: number) => string): [number, number];
/** One round value for every 50px of plot, two at least, and never closer than a line of text. */
export declare function timeSeriesValueTicks(domain: readonly [number, number], plotHeight: number, format: (value: number) => string): number[];
/** The time a bar chart covers: every sample with room for its bar, whether it has a reading or not. */
export declare function timeSeriesBarDomain(timestamps: readonly (number | Date)[]): [number, number];
/** Temporal columns share sample positions and diverge around zero. Missing samples remain absent. */
export declare function timeSeriesBars(datasets: readonly ResolvedTimeSeries[], timestamps?: readonly (number | Date)[]): {
    id: string;
    paint: string;
    data: {
        x: number;
        x1: number;
        y: number;
        y1: number;
    }[];
}[];
/** The chosen sample of a bar chart: its whole step, behind the bars, in the plot's px. */
export declare function timeSeriesBand(bars: ReturnType<typeof timeSeriesBars>, cursor: number | Date | undefined, domain: readonly [number, number], width: number): {
    x: number;
    width: number;
} | undefined;
/** Stacked areas retain missing-observation gaps instead of inventing zero contributions. */
export declare function timeSeriesAreas(datasets: readonly ResolvedTimeSeries[], timestamps: readonly (number | Date)[]): {
    id: string;
    data: {
        x: number;
        y: number;
        y1: number;
        defined: boolean;
    }[];
}[];
/** Shared temporal mark vocabulary. */
export type TimeSeriesVariant = "line" | "area" | "stacked-area" | "bar";
export declare const TIME_TICK_CENTER_PX: number;
export declare const VALUE_TICK_GAP_PX = 6;
/** Reserve typography space at both timeline edges, including exact caller-owned bounds. */
export declare function timeSeriesPadding(samples: readonly (number | Date)[], domain: readonly [number, number], valueLabels: readonly string[], formatX: ((value: number | Date) => string) | undefined, inset: number, minimal: boolean): {
    top: number;
    right: number;
    bottom: number;
    left: number;
};
