/** Shared grid geometry and materials for both framework implementations. */
export declare const dataTableClasses: {
    root: string;
    tools: string;
    scroll: string;
    header: string;
    head: string;
    row: string;
    cell: string;
    pager: string;
};
/** Selection takes precedence over hover, which takes precedence over a stripe. */
export declare function dataTableRowClass(index: number, striped: boolean, selectable: boolean, selected: boolean): string;
/** Explorer chrome has its own bands; it never recolors the grid's content. */
export declare const tableExplorerClasses: {
    root: string;
    toolbar: string;
    filters: string;
    filter: string;
    grid: string;
    footer: string;
};
