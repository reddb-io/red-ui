import type { ChartTimestamp, ChartTimeRange } from "../chart";
/** Validate a caller-owned continuous sample-axis viewport. */
export declare function chartTimeRange(range: ChartTimeRange | undefined): [number, number] | undefined;
/** Nearest retained observation by timestamp; an unset cursor reads the latest. */
export declare function chartTimeIndex<T>(samples: readonly T[], active: ChartTimestamp | null | undefined, timestamp: (sample: T) => number): number;
/** Keep measured timestamps inside the normalized, inclusive zoom shared by a dashboard. */
export declare function inTimeRange(timestamp: ChartTimestamp | null | undefined, range: readonly [number, number] | null | undefined): boolean;
/** A linked cursor only draws inside the visible continuous domain. */
export declare function chartCursor(active: ChartTimestamp | null | undefined, domain: readonly [number, number]): number | undefined;
/** Only draw the visible sorted window plus two neighbours at each edge.
 * Neighbours preserve clipped segments and monotone tangents without repainting retained history.
 */
export declare function chartWindowPoints<T>(points: readonly T[], domain: readonly [number, number], timestamp: (point: T) => number): readonly T[];
/** A drag in either direction must produce a finite, increasing viewport. */
export declare function normalizedBrush(range: readonly [number, number]): readonly [number, number] | null;
export interface TimeBrush {
    pointerId: number;
    startPx: number;
    currentPx: number;
    startX: number;
}
/** A click selects one sample. A drag only changes the visible window. */
export declare function timeBrushResult(drag: TimeBrush, endPx: number, endX: number): "click" | readonly [number, number] | null;
