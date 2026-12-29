/**
 * A determinate RedDB field: the file silhouette fills with the brand red from
 * the bottom up to how much is done. The R is the mark and is never drawn.
 */
/** How much is done, 0 to 1: a value that is not a finite number reads 0, and anything outside 0..1 is clamped. */
export declare function fieldProgress(value: number): number;
/** The default announced text for a share of work done: 0.42 reads "42%". */
export declare function fieldValueText(progress: number): string;
/**
 * What the fill shows while it counts toward `target`: never more than is
 * done, so a count that would run past its target holds at it, and never
 * outside 0..1.
 */
export declare function fieldShown(reading: number, target: number): number;
