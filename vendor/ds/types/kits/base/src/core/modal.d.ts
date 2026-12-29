/** Stops the page scrolling under a modal surface; the last one to close lets it scroll again. */
export declare function lockPageScroll(document: Document): () => void;
/** A host shell must yield its shortcuts to events originating in a modal, including shadow DOM. */
export declare function isEventFromModal(event: Event): boolean;
export declare const modalFocusable = "button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex=\"-1\"])";
export interface ModalOptions {
    initialFocus(): "body" | "actions";
    dismissible(): boolean;
    requestOpen(open: boolean): void;
}
/**
 * How long a dialog that has just closed keeps drawing its exit, in ms: its
 * longest transition (the Tokens Layer's presence rules, the settle spring's
 * felt duration × tempo). 0 when nothing transitions (calm, reduced motion, an
 * engine without `overlay`).
 */
export declare function exitDuration(element: Element): number;
export declare function createModalController(dialog: HTMLDialogElement, options: ModalOptions): {
    sync: (open: boolean) => void;
    destroy(): void;
};
