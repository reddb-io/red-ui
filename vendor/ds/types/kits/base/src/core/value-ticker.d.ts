/**
 * A number that counts toward its target, after franciscop/ola: when the
 * target moves mid-flight, the count keeps its current speed and curves
 * smoothly toward the new one instead of restarting from rest.
 *
 * The offset from the target follows a cubic Hermite with x(0) = x0,
 * x'(0) = v0 and x(T) = x'(T) = 0.
 */
export interface TickerState {
    /** The target the count is heading for. */
    target: number;
    /** Offset from the target when the current leg started. */
    x0: number;
    /** Velocity (units per ms) when the current leg started. */
    v0: number;
    /** When the current leg started, in ms. */
    start: number;
    /** How long a leg runs, in ms. */
    duration: number;
}
/** Position and velocity of a leg at `now`. Settled legs return the target and 0. */
export declare function tickerSample(state: TickerState, now: number): {
    value: number;
    velocity: number;
    done: boolean;
};
/** Start a new leg toward `target` from wherever the count is now, keeping its velocity. */
export declare function tickerRetarget(state: TickerState, target: number, now: number, duration: number): TickerState;
/** Decimals the target shows, so a count toward 12 reads 7, 8, 9… and toward 1.25 reads 1.03… */
export declare function tickerDecimals(target: number): number;
/**
 * Paint-only counting for an element: `update` hands it each new value and
 * `paint` receives every frame's reading. A leg runs twice the level's settle
 * time, scaled by the Density tempo; calm, reduced motion, a hidden tab or an
 * off-screen element paint the target at once.
 */
export declare function valueTicker(element: Element, paint: (value: number) => void): {
    update(target: number): void;
    destroy(): void;
};
