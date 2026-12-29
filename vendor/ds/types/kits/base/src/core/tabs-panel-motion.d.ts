/**
 * The Tabs panel following the selection edge. When the active tab changes,
 * the newly shown panel enters from the side the edge moved toward,
 * `TABS_PANEL_SHIFT` away and at `TABS_PANEL_FADE` opacity, and settles in
 * place on the motion level's settle spring. Only its paint moves (transform
 * and opacity), never its layout box.
 *
 * The snappy spring (Tactile) settles flush, never past its place; the
 * bouncier springs overshoot a little, as they do elsewhere. A switch made
 * mid-slide starts from what is drawn at that moment, so quick switches never
 * stack offsets or leave a panel half-faded. Calm and reduced motion (settle
 * in 0ms) swap at once. GPUI's `settle_panel` follows the same rule.
 */
/** How far, in pixels, a panel starts from its place along the list's axis. */
export declare const TABS_PANEL_SHIFT = 8;
/** The opacity a panel starts from at most. */
export declare const TABS_PANEL_FADE = 0.6;
/** A panel as drawn: its offset along the list's axis and its opacity. */
export interface TabsPanelDrawn {
    offset: number;
    opacity: number;
}
/**
 * Where a panel starts when the selection moves toward `direction` (1 forward,
 * -1 back), given what is drawn now: one shift toward the new tab from there,
 * never more than one shift, and never brighter than the fade.
 */
export declare function tabsPanelStart(drawn: TabsPanelDrawn, direction: number): TabsPanelDrawn;
/** What `start` draws once the easing has covered `progress` of the way, 0 to 1 (or past it). */
export declare function tabsPanelAt(start: TabsPanelDrawn, progress: number): TabsPanelDrawn;
/** A CSS `linear()` easing with every stop held at or below 1, so it settles flush. */
export declare function settleFlush(easing: string): string;
/**
 * Moves the panel of `list`'s active tab as the selection changes. `panelOf`
 * finds the panel a tab shows. Returns a cleanup that stops watching.
 */
export declare function tabsPanelMotion(list: HTMLElement, panelOf: (tab: HTMLElement) => HTMLElement | undefined): () => void;
