import type { SkeletonShape } from "../skeleton.variants";
/** How many rows a repeating silhouette draws, or `fill` for as many as its space holds. */
export type SkeletonRows = number | "fill";
/** One loading drawing: the height it reserves in Density steps, and its passive markup. */
export interface SkeletonDrawing {
    /** Grid tracks that reserve the natural height; a round chart is square and has none. */
    tracks?: string;
    markup: string;
}
/** Validates counts before allocating a drawing in either native renderer. */
export declare function skeletonCounts(rows?: SkeletonRows, columns?: number): {
    rows: number | "fill";
    columns: number;
};
/**
 * The passive drawing both renderers share. Every string in it is a literal of
 * this module and every count is validated, so no caller text enters the markup.
 */
export declare function skeletonDrawing(shape: SkeletonShape, rows?: SkeletonRows, columns?: number): SkeletonDrawing | undefined;
/** The clip around a drawing. It is a size container, so marks answer to the skeleton's own box, not the page's. */
export declare function skeletonLayer(shape: SkeletonShape, rows?: SkeletonRows): string;
/**
 * Grows a filling skeleton to the end of the space it loads into.
 *
 * A parent with a definite height already bounds it through `height: 100%`. In a
 * page that only scrolls, percentages mean nothing, so this measures what is left
 * below the skeleton in the nearest region that keeps its size, and stops where
 * that region would start to scroll. It never goes below the reserved rows.
 *
 * A skeleton inside a closed drawer or an unselected tab has no space to measure yet:
 * it measures when its parent is laid out, and again when the parent's box changes.
 */
export declare function fillSkeleton(root: HTMLElement): () => void;
