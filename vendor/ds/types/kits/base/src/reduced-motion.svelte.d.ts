/** The platform query shared by every Motion Primitive. */
export declare const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
export interface ReducedMotionPreference {
    readonly current: boolean;
}
/**
 * A component-scoped reactive view of the reader's motion preference.
 *
 * The browser media query remains the source of truth. The rune mirrors it so
 * a mounted component follows preference changes without owning listeners.
 */
export declare function useReducedMotion(): ReducedMotionPreference;
