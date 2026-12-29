import type { TableColumnAlign, TableDividers } from "./table";
import { type DataTableSize } from "./data-table.variants";
/** The cell is the target, so the checkbox itself can stay at its glyph size. */
export declare const dataTableCheck: {
    root: string;
    control: string;
    box: string;
    mark: string;
};
/** A table can shrink a cell past its preferred width. Keep the target on the label. */
export declare function dataTableCheckTarget(dividers?: TableDividers): string;
/** Grid lines need an inset on both sides of the mark. */
export declare function dataTableCheckCell(size?: DataTableSize, dividers?: TableDividers): string;
/** A row's own small control: no taller than the row, whose rule it may cover, so the row keeps its height at every size. */
export declare function dataTableRowControl(size?: DataTableSize, extra?: string): string;
/** Shared grid geometry and materials for both framework implementations. */
export declare const dataTableClasses: {
    sort: string;
    root: string;
    toolButton: string;
    columnsTrigger: string;
    tools: string;
    bulkBar: string;
    bulkBarFloating: string;
    bulkSummary: string;
    bulkFailed: string;
    bulkOffer: string;
    rowMenu: string;
    popover: string;
    facetChip: string;
    filterField: string;
    chipRemove: string;
    chevron: string;
    rowLink: string;
    groupRow: string;
    pinnedStart: string;
    pinnedEnd: string;
    summaryHead: string;
    expandedRow: string;
    expandedRowBorderless: string;
    expandedPanel: string;
    pager: string;
};
export declare function dataTableScrollClass(dividers?: TableDividers, virtualize?: boolean, summary?: boolean): string;
/** The caption above the headings, inside the frame; hidden, it names the table for assistive technology. */
export declare function dataTableCaptionClass(hidden?: boolean): string;
export declare function dataTableHeaderClass(dividers?: TableDividers, summary?: boolean, size?: DataTableSize): string;
/**
 * Apply the same numeric contract to each column's header and body. A numeric
 * column keeps its figures on one line, so the table never narrows it below them.
 */
export declare function dataTableAlignment(align?: TableColumnAlign): string;
/**
 * A text value's line. Its column reads it at its full width while the row has room
 * and gives way down to its inset when it has not, as `minmax(0, max-content)` sizes
 * it; the Spec's `text` slot inside ends the value in an ellipsis.
 */
export declare const dataTableLine = "grid grid-cols-[minmax(0,max-content)]";
/** The Spec's `text` slot: one line, ending in an ellipsis. */
export declare function dataTableText(extra?: string): string;
/**
 * A column heading: the Spec's head at this size, in capitals as an eyebrow reads.
 * `extra` merges over it, so a gutter column's own inset replaces the cell inset.
 */
export declare function dataTableHeadClass(dividers?: TableDividers, size?: DataTableSize, extra?: string): string;
/** A body cell: the Spec's cell at this size; `extra` merges over it, as for a heading. */
export declare function dataTableCellClass(dividers?: TableDividers, size?: DataTableSize, extra?: string): string;
/** Selection takes precedence over hover, which takes precedence over a subtle stripe. */
export declare function dataTableRowClass(index: number, striped: boolean, pressable: boolean, selected: boolean, dividers?: TableDividers, expanded?: boolean, inspected?: boolean, failed?: boolean): string;
