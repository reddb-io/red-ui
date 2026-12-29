/**
 * The scroll shadow under a sticky header: none at rest, `--reddb-shadow-sm`
 * once one row has passed under the header. Its opacity follows the scroll
 * position, so it stays under calm and reduced motion.
 *
 * The Tokens Layer draws it on `.reddb-scroll-shadow`, on a scroll timeline
 * where the engine has one, over `--reddb-scroll-shadow-range` (a registered
 * `<length>`, the component's row height) from `--reddb-scroll-shadow-start`.
 * This sets that start on the scroller: where the header comes to rest against
 * its top, below a caption that scrolls away first, so the ramp begins as rows
 * begin to pass under the header. Without scroll timelines (Firefox) the same
 * keyframe runs paused at `--reddb-scroll-progress`, which this also sets from
 * the scroll position.
 *
 * A table whose rows take no Density role sets no range; this measures its
 * first row instead and sets that on the scroller.
 */
export declare function scrollShadow(scroller: HTMLElement): () => void;
/** How far the shadow has come in, 0 to 1, `top` px into a ramp of `range` px. */
export declare function scrollProgress(top: number, range: number): number;
