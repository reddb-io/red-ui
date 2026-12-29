/**
 * Remembers which panels have been seen closed. A panel unfolds (carries
 * `data-unfold`, which the Tokens Layer wipes open on the gentle spring) only
 * when it opens after that: one already open on first render, on hydration or
 * when a view is restored appears in its final state.
 */
export declare class UnfoldTracker {
    #private;
    /**
     * Reads every panel's key and the open ones; returns the open keys that
     * unfold. Reading the same state twice gives the same answer, so a render
     * that runs twice is safe.
     */
    update(all: readonly string[], open: readonly string[]): ReadonlySet<string>;
}
