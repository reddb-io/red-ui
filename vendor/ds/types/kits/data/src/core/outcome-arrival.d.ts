/**
 * How an entry ended, beside its name. It comes in once, as a new row does, when the entry it
 * belongs to moves on (a request that was pending gets its answer). Another entry in its place,
 * and the first render, bring their own and move nothing.
 */
export declare class OutcomeArrival {
    #private;
    /** The part that draws `outcome`, of the entry `entry`. */
    turn(part: Element | null | undefined, entry: string, outcome: string): void;
}
