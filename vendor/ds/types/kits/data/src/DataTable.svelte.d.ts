export { applyChanges, initialTableSort, configureTableColumns, tableQueryField, filterByFacets, filterRows, groupTableRows, paginateRows, rowsToCsv, rowsToMarkdown, sortRows, stageChange, valueWithChanges, virtualWindow, } from "./table";
export type { PaginatedRows, PaginationOptions, SortDirection, TableActionItem, TableActionsContext, TableActionsReveal, TableBulkActionsContext, TableBulkBarPosition, TableBulkFailure, TableBulkOutcome, TableBulkQuery, TableBulkResult, TableCellContext, TableChange, TableColumn, TableColumnAlign, TableColumnPin, TableDividers, TableFacet, TableFacetOption, TableFacetSelection, TableFilters, TableRow, TableRowGroup, TableRowKey, TableRowRenderContext, TableSelectionMode, TableQuery, TableSort, VirtualWindow, VirtualWindowOptions, } from "./table";
import type { TableContract } from "./core/contracts/table";
import { type Snippet } from "svelte";
import { type TableActionsContext, type TableBulkActionsContext, type TableCellContext, type TableChange, type TableFacetSelection, type TableFilters, type TableRow, type TableRowKey, type TableRowRenderContext, type TableQuery, type TableSort } from "./table";
interface Props extends TableContract {
    /** Receives a complete immutable staged change-set after each edit. */
    onchangeschange?: (changes: readonly TableChange[]) => void;
    /** Reports the complete requested query, including configured API field names in server mode. */
    onquerychange?: (query: TableQuery) => void;
    /** Reports the sort order. */
    onsortchange?: (sort: TableSort | null) => void;
    /** Reports every column filter after one changes. */
    onfilterschange?: (filters: TableFilters) => void;
    /** Reports the page the reader moved to. */
    onpagechange?: (page: number) => void;
    /** Reports changes to the global search query when `searchable` is enabled. */
    onsearchchange?: (query: string) => void;
    /** Reports the updated list of expanded row keys when `expandable` is enabled. */
    onexpandedchange?: (keys: readonly TableRowKey[]) => void;
    /** Reports the updated list of checked row keys when `selectionMode` is `"multi"`. */
    onselectedrowschange?: (keys: readonly TableRowKey[]) => void;
    /** Reports changes to the active faceted filter selections. */
    onfacetschange?: (facets: TableFacetSelection) => void;
    /** Caller-owned buttons, links, menus or controls at the end of the toolbar; receives filtered rows, current page, selection and staged edits. Also renders when built-in filters and column visibility are absent. */
    actions?: Snippet<[TableActionsContext]>;
    /** Caller-owned rendering for read-only cells; editing keeps the Table's own editor. */
    cell?: Snippet<[TableCellContext]>;
    /** Caller-owned content for a grid with no rows after filtering. */
    empty?: Snippet;
    /** Caller-owned detail panel rendered smoothly below an expanded row. */
    expandedRow?: Snippet<[TableRowRenderContext]>;
    /** Caller-owned quick action buttons rendered at the trailing end of each row. */
    rowActions?: Snippet<[TableRowRenderContext]>;
    /** Caller-owned bulk action controls shown when one or more rows are checked in `"multi"` selection mode. */
    bulkActions?: Snippet<[TableBulkActionsContext]>;
    /**
     * Item activation: receives the row a
     * pointer or Enter/Space on a read-only cell activates.
     */
    onselect?: (key: TableRowKey, row: TableRow) => void;
    /** Reports the key under the pointer or keyboard focus, or null when inspection ends. */
    oninspectedrowchange?: (key: TableRowKey | null) => void;
    /** Called when the person retries after a failed load. */
    onretry?: () => void;
    /** Extra classes, merged onto the `table` element itself, inside its scroll region. */
    class?: string;
}
declare const DataTable: import("svelte").Component<Props, {}, "">;
type DataTable = ReturnType<typeof DataTable>;
export default DataTable;
