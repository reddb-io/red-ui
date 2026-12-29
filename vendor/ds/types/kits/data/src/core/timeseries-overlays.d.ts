import { type Domain, type VizAnnotationTone, type VizEventAnnotation, type VizPinnedPoint, type VizReferenceLine, type VizThresholdBand } from "../viz-core";
import type { ResolvedTimeSeries, TimeSeriesDataset, TimeSeriesPoint } from "../time-series";
import type { VizSyncStore } from "./viz-sync";
/** A direct focus move within the same group keeps the inspected instant.
 * Transfer ownership so the new explorer also clears the cursor on exit. */
export declare function blurTimeExplorer(event: {
    currentTarget: EventTarget | null;
    relatedTarget: EventTarget | null;
}, store: VizSyncStore | null | undefined, source: string): void;
export interface PlotBox {
    readonly left: number;
    readonly right: number;
    readonly top: number;
    readonly bottom: number;
    readonly width: number;
    readonly height: number;
}
export declare function toneStroke(tone?: VizAnnotationTone): string;
export declare function computePlotBox(width: number, height: number, padding: {
    left: number;
    right: number;
    top: number;
    bottom: number;
}): PlotBox;
export declare function projectXToPlot(x: number, domain: readonly [number, number], box: PlotBox): number;
export declare function projectYToPlot(y: number, yDomain: Domain, box: PlotBox): number;
export declare function buildComparisonPath(points: readonly TimeSeriesPoint[] | undefined, xDomain: readonly [number, number], yDomain: Domain, box: PlotBox): string;
export interface PositionedDirectLabel {
    readonly id: string;
    readonly label: string;
    readonly valueText: string;
    readonly color: string;
    readonly x: number;
    readonly y: number;
}
export declare function computeDirectLabels(datasets: readonly (TimeSeriesDataset & {
    paint: string;
})[], yDomain: Domain, box: PlotBox, format: (v: number) => string): PositionedDirectLabel[];
export declare function formatPinDeltaDetail(pinned: VizPinnedPoint | null, currentX: number, samples: ReadonlyMap<number, number>, format: (v: number) => string): string | undefined;
/** The fixed readout, slider and pointer tooltip all use the receiving series' units. */
export declare function timeSeriesReadings(datasets: readonly ResolvedTimeSeries[], sample: number | Date | undefined, pin: VizPinnedPoint | null, format: (value: number) => string): {
    id: string;
    label: string;
    color: string;
    value: string;
    detail: string | undefined;
}[];
/** The previous period beside a sample, with the first series' change against it. */
export declare function comparisonReading(datasets: readonly ResolvedTimeSeries[], comparison: readonly TimeSeriesPoint[] | undefined, sample: number | Date | undefined, format: (value: number) => string): ReturnType<typeof timeSeriesReadings>;
export declare function timeSeriesAnnouncement(label: string, readings: ReturnType<typeof timeSeriesReadings>): string;
export declare function findComparisonValue(points: readonly TimeSeriesPoint[] | undefined, targetX: number): number | undefined;
export type { VizEventAnnotation, VizReferenceLine, VizThresholdBand };
