/**
 * Retargeting a moving spring with the speed it had. When a movement on the
 * motion level's settle spring is interrupted (a tab chosen while the edge is
 * still travelling), the next run starts from where it is drawn and keeps its
 * velocity, so quick changes read as one continuous motion instead of a stop
 * and a fresh start.
 *
 * The closed form is the Tokens Layer's `springState`, which GPUI shares; a
 * test holds this copy to the shipped physics. The physics come from the
 * level's `--reddb-motion-settle-stiffness` and `-damping`, so calm and reduced
 * motion (no settle spring) never retarget: they land at once.
 */
/** The share of the distance a spring may still be away from its target when it counts as settled. */
export declare const SPRING_REST = 0.005;
/** A spring's physics, at mass 1. */
export interface SpringPhysics {
    stiffness: number;
    damping: number;
}
/** The settle spring of the motion level in effect, and the Density's tempo on its durations. */
export interface SettleSpring extends SpringPhysics {
    tempo: number;
}
/** A box in viewport pixels, as `getBoundingClientRect` reports it. */
export interface SpringBox {
    left: number;
    top: number;
    width: number;
    height: number;
}
/**
 * Position and velocity of a unit spring released from 0 toward 1 with
 * `velocity` (in whole distances per second), `seconds` after release.
 */
export declare function springState(spec: SpringPhysics, seconds: number, velocity?: number): {
    position: number;
    velocity: number;
};
/** Seconds until the spring stays within `SPRING_REST` of its target, rounded up to 10ms, as the tokens derive. */
export declare function springSettleSeconds(spec: SpringPhysics, velocity?: number): number;
/** A run of the spring from `velocity`: a CSS `linear()` easing sampled every 10ms, to 4 decimals, and its length in seconds. */
export declare function springRun(spec: SpringPhysics, velocity?: number): {
    easing: string;
    seconds: number;
};
/** The settle spring `element` moves on, or `undefined` at calm, under reduced motion or with no physics shipped. */
export declare function settleSpring(element: Element): SettleSpring | undefined;
/**
 * The velocity, in whole distances of the new move per second, that a new run
 * from `start` to `end` keeps from a run carrying a box from `from` to `to`
 * that began `elapsedMs` ago with `velocity`. It follows the new move's longer
 * axis; a move shorter than a pixel starts at rest.
 */
export declare function carriedVelocity(spring: SettleSpring, run: {
    from: SpringBox;
    to: SpringBox;
    velocity: number;
}, elapsedMs: number, start: SpringBox, end: SpringBox): number;
