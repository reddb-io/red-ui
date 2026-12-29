/**
 * How long a receipt is remembered, in ms: the receipt runs 1.6 × the gentle
 * spring's 570ms at the slowest tempo, rounded up. A cell drawn later than
 * this (a virtualized row scrolled into view) shows no receipt.
 */
export declare const RECEIPT_MEMORY_MS = 1000;
/** One receipt's mark: `a` or `b`, alternating so a second change restarts it. */
export type ReceiptMark = "a" | "b";
/** A cell's identity: its row key and column key. */
export declare function receiptKey(row: string | number, column: string): string;
/**
 * Remembers each shown cell's value and which cells took a new one. A cell
 * gets a receipt only when its row and column were already shown: a first
 * load, a new row or a new column is not a write.
 */
export declare class ReceiptTracker {
    #private;
    /** Reads the shown cells (`[receiptKey, value]`) at `now`; returns the cells to mark. */
    update(cells: Iterable<readonly [string, unknown]>, now: number): Map<string, ReceiptMark>;
    /** The cells whose receipt still shows at `now`. */
    current(now: number): Map<string, ReceiptMark>;
}
