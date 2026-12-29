/**
 * Rubber-band bounds. A drag that runs past a limit (a split divider at its
 * min or max) keeps following the pointer with growing resistance, never more
 * than the Density's reach past the limit, and springs back to the limit on
 * `snappy` when released. The value the drag commits stays inside its bounds:
 * the stretch is drawn as a `translate`, never laid out.
 *
 * - Tiny halves the reach, as every stretch and overshoot at Tiny.
 * - Calm and reduced motion (no settle spring) stop hard at the limit.
 *
 * GPUI mirrors this in `base::motion` (`rubber_band`, `RUBBER_BAND_REACH`).
 */
/** How far past its limit a drag may be drawn, in px, by Density: half at Tiny. */
export declare const RUBBER_BAND_REACH: {
    readonly tiny: 16;
    readonly compact: 32;
    readonly comfortable: 32;
    readonly spacious: 32;
};
/** How much of the pointer's first pixels past the limit the drawn stretch follows. */
export declare const RUBBER_BAND_GIVE = 0.55;
/**
 * The stretch drawn for a drag `over` px past its limit (signed): it follows at
 * `RUBBER_BAND_GIVE` at first, then gives less and less, approaching `reach`.
 */
export declare function rubberBand(over: number, reach: number): number;
/**
 * The reach `element` stretches by, from the nearest Density region; `0` at
 * calm and under reduced motion, where a drag stops hard at its limit.
 */
export declare function rubberBandReach(element: Element): number;
/**
 * Springs `element` back from a drawn stretch of `from` px along `axis` to its
 * place, on `snappy` × the Density tempo. Returns the animation, to cancel
 * when a new drag begins; nothing at calm or under reduced motion.
 */
export declare function snapBack(element: HTMLElement, axis: "x" | "y", from: number): Animation | undefined;
