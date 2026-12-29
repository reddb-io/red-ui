/** A local opt-out can quiet a subtree. A system preference always wins. */
export declare const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
export declare function watchMediaPreference(media: MediaQueryList | undefined, update: () => void): () => void;
export declare function calmScope(element: Element): boolean;
/** Observe only this control's ancestry. No document-wide subtree subscription. */
export declare function watchMotion(element: Element, change: (reduced: boolean) => void): () => void;
