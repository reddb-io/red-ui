/** Stagger steps in one arrival: rows past the last step enter with it. Matches the tokens' `STAGGER_STEPS`. */
export declare const ARRIVAL_STEPS = 8;
/**
 * How long an arrival is remembered, in ms: the longest settle (travel)
 * spring (springy, 590ms) plus every stagger step at the slowest level
 * (56ms × 7), rounded up. A row that mounts later than this (a virtualized row
 * scrolled into view) does not animate.
 */
export declare const ARRIVAL_MEMORY_MS = 1000;
/**
 * The rows in `keys` that arrived since `previous`, each with its stagger step
 * in display order. Nothing arrives on the first load (`previous` undefined or
 * empty) or when every key changed at once, which is a new result, not new rows.
 */
export declare function arrivals<K>(previous: ReadonlySet<K> | undefined, keys: readonly K[]): Map<K, number>;
/**
 * Remembers what a live collection held and which rows arrived in its last
 * updates, for a component to mark them. `update` returns the rows to mark
 * now: those that arrived within `ARRIVAL_MEMORY_MS`, with their steps.
 */
export declare class ArrivalTracker<K> {
    #private;
    update(keys: readonly K[], now: number): Map<K, number>;
    /** The rows still arriving at `now`. */
    current(now: number): Map<K, number>;
}
/**
 * The entries that joined a list whose rows all stay mounted, such as a
 * Timeline, each with its stagger step. A row keeps its mark while it is in the
 * list: its entrance plays once, so nothing has to clear it. Reading the same
 * keys twice gives the same answer, so a render that runs twice is safe.
 */
export declare class EntryArrivals<K> {
    #private;
    update(keys: readonly K[]): ReadonlyMap<K, number>;
}
