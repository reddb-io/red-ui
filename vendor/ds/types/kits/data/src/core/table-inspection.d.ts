import type { TableRowKey } from "../table";
type Report = (key: TableRowKey | null) => void;
type Boundary = {
    currentTarget: HTMLTableRowElement;
    relatedTarget?: EventTarget | null;
    pointerType?: string;
};
/** An inspected row never moves selection, keyboard focus or the current page. */
export declare function createTableInspection(): {
    enter(event: Boundary, key: TableRowKey, notify: Report): void;
    leave(event: Boundary): void;
    reconcile(grid: HTMLTableElement | null | undefined, notify: Report | undefined): void;
    clear: () => void;
};
/** Keep exactly one data row reachable after filtering, grouping or paging. */
export declare function tableTabRow(entries: readonly ({
    kind: "row";
    rowPosition: number;
} | {
    kind: "group";
})[], active: number): number;
export {};
