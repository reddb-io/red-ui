export interface TopLayerOptions {
    /** An element of its own under the surface, so a press beside it can close it. */
    scrim?: HTMLElement | null | undefined;
    /** What keeps the surface's place in the page: it opens out of it. */
    from?: HTMLElement | null | undefined;
    /** Escape was pressed and nothing inside the surface took it. Without it Escape stays the page's. */
    dismiss?: (() => void) | undefined;
}
/** Lifts `surface` over the page and returns what puts it back. */
export declare function presentOverPage(surface: HTMLElement, { scrim, from, dismiss }: TopLayerOptions): () => void;
