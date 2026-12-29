/**
 * FLIP for insert, remove and reorder. When a container's children change
 * (one is added, removed or moved), every child that stays slides from the
 * box it was drawn in to its new one. The layout box takes its final place at
 * once; the slide is a `translate` on the motion level's settle spring × the
 * Density tempo, siblings one stagger step apart (at most `LAYOUT_STAGGER_STEPS`).
 *
 * - Nothing moves on first render, on hydration, or when the container is
 *   resized: only a change of its children starts a slide.
 * - A new result set (fewer than half the children stay) lands at once, so a
 *   fresh set of rows or tiles never flies about.
 * - A child added appears in its place; one removed is gone at once (nothing
 *   waits on an exit); the others close the gap.
 * - A change mid-slide starts each child from where it is drawn, with the
 *   speed it had (`spring-retarget.ts`), and without a fresh stagger wait.
 * - Calm and reduced motion (no settle spring) land at once.
 * - Boxes are read from the container's top. One that holds its bottom and grows
 *   upwards (a stack of toasts over the page's foot) reads them `from` its `end`.
 *
 * GPUI's `LayoutFlip` (`native/gpui/src/base/motion.rs`) plans the same moves
 * from the boxes it drew last frame.
 */
import { type SpringBox } from "./spring-retarget";
/** The stagger steps one change spreads its moves over, as the Tokens Layer's `STAGGER_STEPS`. */
export declare const LAYOUT_STAGGER_STEPS = 8;
/** A move one child makes: from `dx`, `dy` away from its new box, after `step` stagger steps. */
export interface LayoutMove<K> {
    key: K;
    dx: number;
    dy: number;
    step: number;
}
/**
 * The moves a change makes, from where each child was drawn (`drawn`) to its
 * new box (`next`, in display order). None on the first change (nothing was
 * drawn) or for a new result set; a child that moved under half a pixel stays.
 */
export declare function planLayoutMoves<K>(drawn: ReadonlyMap<K, SpringBox>, next: ReadonlyArray<readonly [K, SpringBox]>): LayoutMove<K>[];
/**
 * Slides `container`'s children between their boxes whenever they are added,
 * removed or reordered. Returns the cleanup. Use as a Svelte attachment or
 * from a React ref callback.
 */
export declare function layoutFlip(container: HTMLElement, { from }?: {
    from?: "start" | "end";
}): () => void;
