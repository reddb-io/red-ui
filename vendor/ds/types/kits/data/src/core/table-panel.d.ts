/**
 * What a panel over the table does while it is open, as an attachment or a ref: it moves by
 * whatever part of it the page would cut off, takes the focus, walks a menu's items by the
 * arrows, Home and End, and gives the focus back when it closes.
 */
export declare function tablePanel(panel: HTMLElement | null): (() => void) | undefined;
