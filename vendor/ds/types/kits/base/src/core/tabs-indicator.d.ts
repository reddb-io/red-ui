/**
 * The Tabs indicator slide. When the active tab changes, a short-lived bar
 * carries the active edge from the tab it left to the new one on the motion
 * level's settle spring (overshooting a little at expressive and playful),
 * then hands back to the trigger's own edge.
 *
 * The bar owns geometry and motion only. The resting edge and its colour stay
 * on the trigger's classes; the bar copies the new tab's computed edge colour,
 * so it follows whatever role the active tab wears. Calm and reduced motion
 * (settle in 0ms) and tabs without an edge (`text`) skip it.
 *
 * A tab chosen while the edge is still travelling retargets it from where it
 * is drawn with the speed it had (`spring-retarget.ts`), so quick changes read
 * as one movement.
 */
/** A box in viewport pixels, as `getBoundingClientRect` reports it. */
export interface TabsEdgeBox {
    left: number;
    top: number;
    width: number;
    height: number;
}
/** The keyframes that carry an edge drawn at `to` so it starts over `from`. */
export declare function tabsIndicatorKeyframes(from: TabsEdgeBox, to: TabsEdgeBox): Keyframe[];
/** How a list marks the one of its entries that is chosen. */
export interface EdgeMarks {
    /** The chosen entry. */
    marked: string;
    /** The list an entry belongs to, so a nested one keeps its own. */
    list: string;
    /** The attribute that changes as another entry is chosen. */
    attribute: string;
}
/**
 * Slides the active edge of `list` between tabs as the selection changes.
 * Returns a cleanup that stops watching and restores any edge it hid.
 */
export declare function tabsIndicator(list: HTMLElement): () => void;
/** `tabsIndicator` for any list whose chosen entry wears an edge, as a Navbar's destinations do. */
export declare function edgeIndicator(list: HTMLElement, marks: EdgeMarks): () => void;
