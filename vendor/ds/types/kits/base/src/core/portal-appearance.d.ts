/**
 * Resolve before the first popup render so native modal portals never mount on body first.
 * A panel drawn over the page (`top-layer.ts`) is one too: on the body its popups would open under it.
 */
export declare function modalPortalContainer(source: HTMLElement): HTMLElement | undefined;
/** The comfortable `gap-md`, used until the source's region can be measured. */
export declare const PORTAL_GAP_FALLBACK = 8;
/**
 * The source region's `gap-md` in pixels: the distance an anchored overlay keeps
 * from its trigger, so it follows the trigger's Density as GPUI's overlays do.
 */
export declare function regionGap(source: HTMLElement): number;
/** The portal retains its source's independent appearance axes, `gap-md` and native modal boundary. */
export declare function observePortalAppearance(source: HTMLElement, changed: (state: {
    attributes: Record<string, string>;
    container: HTMLElement | undefined;
    gap: number;
}) => void): () => void;
