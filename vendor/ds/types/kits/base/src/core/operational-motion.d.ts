/** Native visibility/motion observation with adapter-owned cleanup. */
export declare function observeActivity(element: Element, change: (allowed: boolean) => void): () => void;
/** Semantics update immediately; only paint receives an optional fade. */
export declare function valuePresentation(element: HTMLElement): {
    update(next: unknown, enabled: boolean): void;
    destroy(): void;
};
/**
 * A committed transfer presents as a morph: the destination is drawn out of
 * the source on the settle spring (see `morphPresentation`). Neither element's
 * semantics or focus change; `duration` times it only where the theme ships no
 * spring physics. It stops when the source leaves the screen or the page.
 */
export declare function transferPresentation(host: HTMLElement, fromId: string, toId: string, duration: number): () => void;
