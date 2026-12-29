import type { VisibleTreeNode } from "../tree";
/**
 * The rows of a tree that come in while it is watched, each with its stagger step: those a branch
 * shows as it opens, a node the tree never had, and one dropped at a new place. A node that a
 * filter takes out and gives back is simply there, as every node is on the first render. GPUI
 * keeps the same rule in its `TreeView`.
 */
export declare class TreeArrivals {
    #private;
    /** The row a person just dropped somewhere else. It comes in there once the caller has moved it. */
    drop(row: VisibleTreeNode | undefined): void;
    update(rows: readonly VisibleTreeNode[], open: ReadonlySet<string>, now: number): ReadonlyMap<string, number>;
    /** The rows still coming in at `now`. */
    current(now: number): ReadonlyMap<string, number>;
}
