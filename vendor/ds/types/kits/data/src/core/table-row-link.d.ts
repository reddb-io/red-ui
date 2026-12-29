/** Whether a press on a cell is the row's own: not a control's in it, and not the end of a text selection. */
export declare function pressOpensRow(event: Pick<Event, "target" | "defaultPrevented">, cell: Element): boolean;
/**
 * Goes to a row's `rowHref`. The row's own link takes the press when it draws one, so the
 * application's router answers it as any other link; Ctrl or Command opens a new tab.
 */
export declare function followRow(href: string, event: Pick<MouseEvent, "ctrlKey" | "metaKey">, cell: Element): void;
