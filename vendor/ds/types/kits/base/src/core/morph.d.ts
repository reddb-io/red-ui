/** How far past the destination's edges the clip opens by the end, in pixels: its shadow's reach. */
export declare const MORPH_REACH = 64;
/** The share of the travel over which the destination fades in. */
export declare const MORPH_FADE = 0.25;
/** A box in viewport pixels. */
export interface MorphBox {
    left: number;
    top: number;
    width: number;
    height: number;
}
/** One frame of a morph, at spring position `p` (it may pass 1 while the spring overshoots). */
export interface MorphFrame {
    /** Where the destination is drawn from its own place. */
    x: number;
    y: number;
    /** The clip, inward from each of the destination's edges (negative reaches past it). */
    top: number;
    right: number;
    bottom: number;
    left: number;
    opacity: number;
}
/**
 * The frame at spring position `p` of a morph from the box `from` to the box
 * `to`. What is visible runs from `from`'s top-left at as much of its size as
 * `to` has, to `to` widened by `MORPH_REACH`; both the move and the clip are
 * straight lines in `p`, so a frame can be keyed at any `p` and the rest
 * interpolate exactly.
 */
export declare function morphFrame(from: MorphBox, to: MorphBox, p: number): MorphFrame;
/**
 * Morphs `to` out of `from` (an element or its ID) on the settle spring, and
 * returns what stops it. `fallbackMs` runs the move on the standard ease when
 * the theme ships no spring physics; without it nothing morphs there.
 * Nothing morphs when either is missing or unseen, when the document is
 * hidden, or at calm or under reduced motion: `to` enters as it would anyway.
 */
export declare function morphPresentation(to: HTMLElement, from: HTMLElement | string, fallbackMs?: number): () => void;
