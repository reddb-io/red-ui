/**
 * Tells which parts finished after they were drawn unfinished: a bar that
 * reaches its end, a step that turns complete. One already finished on first
 * render, on hydration or when a view is restored is simply finished.
 */
export declare class Completions {
    #private;
    /** Reads every part's key and the finished ones. Reading the same ones twice gives the same answer. */
    update(all: readonly string[], finished: readonly string[]): ReadonlySet<string>;
}
