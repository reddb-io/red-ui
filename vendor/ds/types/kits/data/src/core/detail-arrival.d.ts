/**
 * A detail beside its list. It comes in once, as a new row does, when it turns to another
 * entry, and is simply there on the first render.
 */
export declare class DetailArrival {
    #private;
    /** The detail now drawn, if any, the entry it holds, `null` while nothing is selected, and any other part that shows it. */
    turn(detail: Element | null | undefined, entry: string | null, ...others: readonly (Element | null | undefined)[]): void;
}
