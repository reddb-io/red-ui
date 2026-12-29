export interface TimeAxis {
    ticks: number[];
    labels: string[];
}
/** The part of an ISO stamp that tells the times of this axis apart, and the most its labels take. */
export declare function timeLabelPart(samples: readonly number[], domain: readonly [number, number]): [from: number, to: number];
/**
 * The most round times in `domain` whose labels stay apart across `width`, never closer than
 * the samples are. `onSamples` keeps only times that were observed, for marks that stand on
 * their sample, such as columns; the tick of a day always stands on the sample of that day.
 * `undefined` when fewer than two fit.
 */
export declare function roundTimeAxis(samples: readonly number[], domain: readonly [number, number], width: number, format?: (time: number) => string, onSamples?: boolean): TimeAxis | undefined;
/** Observed times in `domain`, every so many samples: for samples that no round times stand among. */
export declare function observedTimeAxis(samples: readonly number[], domain: readonly [number, number], width: number, format?: (time: number) => string): TimeAxis;
