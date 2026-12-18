import type { TableColumnAlign, TableDividers } from "./table";
/** Shared grid geometry and materials for both framework implementations. */
export declare const dataTableClasses: {
    sort: string;
    root: string;
    toolButton: string;
    columnsTrigger: string;
    tools: string;
    bulkBar: string;
    bulkBarFloating: string;
    popover: string;
    facetChip: string;
    groupRow: string;
    pinnedStart: string;
    pinnedEnd: string;
    scroll: string;
    summaryScroll: string;
    summaryHead: string;
    scrollBorderless: string;
    header: string;
    headerBorderless: string;
    head: string;
    headGrid: string;
    headBorderless: string;
    row: string;
    rowBorderless: string;
    cell: string;
    cellBorderless: string;
    cellGrid: string;
    expandedRow: string;
    expandedRowBorderless: string;
    expandedPanel: string;
    pager: string;
};
export declare function dataTableScrollClass(dividers?: TableDividers, virtualize?: boolean): string;
export declare function dataTableHeaderClass(dividers?: TableDividers): string;
/** Apply the same numeric contract to each column's header and body. */
export declare function dataTableAlignment(align?: TableColumnAlign): string;
export declare function dataTableHeadClass(dividers?: TableDividers): string;
export declare function dataTableCellClass(dividers?: TableDividers): string;
/** Selection takes precedence over hover, which takes precedence over a subtle stripe. */
export declare function dataTableRowClass(index: number, striped: boolean, selectable: boolean, selected: boolean, dividers?: TableDividers, expanded?: boolean, inspected?: boolean): string;
/** Explorer chrome has its own bands; it never recolors the grid's content. */
export declare const tableExplorerClasses: {
    root: string;
    toolbar: string;
    filters: string;
    filter: string;
    grid: string;
    footer: string;
};
