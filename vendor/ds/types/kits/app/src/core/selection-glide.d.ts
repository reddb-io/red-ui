/**
 * The selection glide of a SidebarNavigation and a SidebarRail. When the current destination changes, a
 * short-lived layer carries the current row's selected surface and its ink
 * start edge from the row it left to the new one on the motion level's settle
 * spring, then hands back to the row's own fill and edge, as the Tabs
 * indicator does for a tab's edge.
 *
 * The layer owns geometry and motion only: it copies the new row's computed
 * fill, edge and corners, so it wears whatever the selection language is.
 * It never glides from a row the person cannot see: when the row it left is
 * gone (virtualised away or re-rendered out) or lies outside its own scrolling
 * region, the new row takes the selection at once. Calm and reduced motion
 * (settle in 0ms) swap at once too.
 *
 * A destination chosen while the layer is still travelling retargets it from
 * where it is drawn with the speed it had, as the Tabs edge does, so quick
 * changes read as one movement.
 */
/** A box in viewport pixels, as `getBoundingClientRect` reports it. */
export interface SelectionBox {
    left: number;
    top: number;
    width: number;
    height: number;
}
/** The keyframes that carry a box drawn at `to` so it starts over `from`. */
export declare function selectionGlideKeyframes(from: SelectionBox, to: SelectionBox): Keyframe[];
/** Whether `box` shows inside `view`, by at least a pixel each way. */
export declare function selectionBoxVisible(box: SelectionBox, view: SelectionBox): boolean;
/** Glide options: which rows take part, and which of them is current. */
export interface SelectionGlideOptions {
    /** Selects the rows that carry the selection, within the root. */
    rows: string;
    /** The attribute whose presence marks the current row. Defaults to `aria-current`. */
    current?: string;
}
/**
 * Glides the selected surface of `root`'s rows as the current one changes.
 * Returns a cleanup that stops watching and restores any row it styled.
 */
export declare function selectionGlide(root: HTMLElement, { rows, current: attribute }: SelectionGlideOptions): () => void;
