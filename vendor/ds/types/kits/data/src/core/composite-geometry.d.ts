import { type CompositeSquareColumn } from "./composite-squares";
import { type CompositeLayout, type CompositeModel, type ResolvedCompositePoint } from "./composite-chart";
export interface CompositeRect {
    x: number;
    y: number;
    width: number;
    height: number;
    paint?: string;
    value?: number;
}
export interface CompositeCandle extends CompositeRect {
    key: number;
    center: number;
    high: number;
    low: number;
    direction: "up" | "down" | "flat";
}
/** The name of a sample reference: its baseline, and the end of the text that is at `x`. */
export interface ReferenceLabel {
    x: number;
    y: number;
    anchor: "start" | "end";
}
/**
 * Where each sample reference says its name: beside its line, on the wider side. When another
 * name or line is in the way it goes to the other side, or to the line of text below. A name
 * with no room is left out; the chart's description has them all.
 */
export declare function referenceLabels(marks: readonly {
    x: number;
    label: string;
}[], width: number, height: number): (ReferenceLabel | undefined)[];
/** Shared native geometry: the two renderers emit exactly the same marks. */
export declare function compositeGeometry(model: CompositeModel, layout: CompositeLayout, hiddenSeries: readonly string[]): {
    layers: {
        path: string;
        fill: string;
        rects: CompositeRect[];
        candles: CompositeCandle[];
        dots: {
            x: number;
            y: number;
        }[];
        squares: CompositeSquareColumn[];
        format?: import("../chart").ChartNumberFormat;
        id: string;
        label: string;
        kind: import("./composite-chart").CompositeChartSeries["kind"];
        axis: "primary" | "secondary";
        paint: string;
        dash?: string;
        gradient?: boolean;
        placement?: "behind" | "lane";
        points: ResolvedCompositePoint[];
        samples: Map<number, ResolvedCompositePoint>;
    }[];
    totals: {
        format: import("../chart").ChartNumberFormat | undefined;
        x: number;
        y: number;
        key: number;
        axis: "primary" | "secondary";
        value: number;
    }[];
    references: {
        x1: number;
        x2: number;
        y1: number;
        y2: number;
        name: ReferenceLabel | undefined;
        id: string;
        label: string;
        paint: string;
        kind: "value" | "sample";
        value: number;
        axis: "primary" | "secondary";
        showLabel?: boolean;
    }[];
    cursor: (key: number) => {
        x: number;
        y: number;
        width: number;
        height: number;
        band: true;
    } | {
        x1: number;
        x2: number;
        y1: number;
        y2: number;
        band: false;
    };
};
/** Squares behind the other layers stay faint; the inspected sample's stand out. */
export declare function squareOpacity(layout: CompositeLayout, inspected: boolean): number;
/** Values yield to geometry rather than colliding in dense category comparisons. */
export declare function compositeColumnLabel(rect: CompositeRect, layout: CompositeLayout, stacked: boolean, format: (value: number) => string): {
    text: string;
    visible: boolean;
    x: number;
    y: number;
};
