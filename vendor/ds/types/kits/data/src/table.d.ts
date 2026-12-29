/** Pure data operations for the Data Kit Table. This module has no Svelte or DOM dependency. */
export type TableRow = Record<string, unknown>;
export type TableRowKey = string | number;
export type SortDirection = "ascending" | "descending";
export interface TableSort {
    key: string;
    direction: SortDirection;
}
/** Complete query emitted for each page, sort or filter interaction. Pages start at one. */
export interface TableQuery {
    page: number;
    pageSize: number;
    sort: TableSort | null;
    filters: TableFilters;
}
export type TableColumnAlign = "start" | "end";
/** Optional sticky edge pinning during horizontal scroll. */
export type TableColumnPin = "start" | "end";
/** Row and column border treatment (`"none"` negative-space lines, `"horizontal"` clean rows, or `"grid"`). */
export type TableDividers = "none" | "horizontal" | "grid";
/** Controls when per-row action buttons become visible (`"always"` or `"hover"` reveal). */
export type TableActionsReveal = "always" | "hover";
/** Multi-row checkbox selection mode (`"none"` or `"multi"`). */
export type TableSelectionMode = "none" | "multi";
/** Placement for the contextual multi-select bulk actions bar (`"inline"` above table or `"floating"` dock at bottom). */
export type TableBulkBarPosition = "inline" | "floating";
/** Action item used by table-level `Actions` dropdown and per-row compact `⋯` menus. */
export interface TableActionItem {
    readonly id: string;
    readonly label: string;
    /** Optional section heading used to visually group items with separators. */
    readonly section?: string;
    /** Optional right-aligned keyboard shortcut hint (e.g. `"C"`, `"⌘E"`). */
    readonly shortcut?: string;
    /** Semantic tone (`"danger"` renders destructive ink). */
    readonly tone?: "default" | "danger";
    /** Optional navigation URL; renders as a semantic anchor menuitem. */
    readonly href?: string;
    /** Optional link target when `href` is supplied. */
    readonly target?: string;
    /** Prevents activation when true. */
    readonly disabled?: boolean;
    /** Callback invoked on activation. */
    readonly onSelect?: () => void;
}
/** One selectable option inside a faceted filter. */
export interface TableFacetOption {
    readonly value: string;
    readonly label: string;
    /** Optional count badge; calculated from current rows when omitted. */
    readonly count?: number;
}
/** Declarative faceted filter exposed via the compact `+ Filter` popover and removable chips. */
export interface TableFacet {
    /** Column key (or custom id when `match` is supplied). */
    readonly key: string;
    /** Visible facet title (e.g. `"Status"`, `"Region"`). */
    readonly label: string;
    /** Available filter options. */
    readonly options: readonly TableFacetOption[];
    /** Custom row predicate; defaults to exact string match on `row[key]`. */
    readonly match?: (row: TableRow, selectedValues: readonly string[]) => boolean;
}
/** Active facet selections keyed by `TableFacet.key`. */
export type TableFacetSelection = Readonly<Record<string, readonly string[]>>;
/** Collapsible group bucket produced by `groupTableRows`. */
export interface TableRowGroup<Row extends TableRow = TableRow> {
    readonly key: string;
    readonly label: string;
    readonly rows: readonly Row[];
}
/** Context supplied to caller-owned `expandedRow` and `rowActions` renderers. */
export interface TableRowRenderContext<Row extends TableRow = TableRow> {
    readonly row: Row;
    readonly key: TableRowKey;
    readonly rowIndex: number;
    readonly expanded: boolean;
    readonly selected: boolean;
    /** Resolved detail-page URL from `rowHref`, when configured. */
    readonly href?: string;
}
/** One row a bulk action could not finish. */
export interface TableBulkFailure {
    readonly key: TableRowKey;
    /** Why, in the reader's words: shown in the bar, grouped, and on the row. */
    readonly reason?: string;
}
/** What a bulk action reports back to `run`. Rows it does not name are done. */
export interface TableBulkResult {
    readonly failed?: readonly TableBulkFailure[];
}
/** How a bulk action ended. */
export interface TableBulkOutcome {
    readonly done: number;
    readonly failed: readonly TableBulkFailure[];
}
/** What the rows in view match, for an action a server runs by query. */
export interface TableBulkQuery {
    readonly search: string;
    readonly filters: TableFilters;
    readonly facets: TableFacetSelection;
}
/** Context supplied to caller-owned `bulkActions` bar when one or more rows are checked. */
export interface TableBulkActionsContext<Row extends TableRow = TableRow> {
    /**
     * The checked rows the search and filters still show, on any page: what an action must act on.
     * Rows they hide are in `hiddenKeys` instead.
     */
    readonly selectedKeys: readonly TableRowKey[];
    readonly selectedRows: readonly Row[];
    /** How many rows an action covers: the selected keys, or every matching row with `allMatching`. */
    readonly count: number;
    /** Checked rows the search or filters hide now. They stay checked, and the bar counts them apart. */
    readonly hiddenKeys: readonly TableRowKey[];
    /**
     * With `selectAllMatching`, the person chose every row that matches, pages not loaded included.
     * Act by `query` then: `selectedKeys` holds only the rows that were on screen.
     */
    readonly allMatching: boolean;
    /** The search, filters and facets the rows match. */
    readonly query: TableBulkQuery;
    /** A `run` is under way. */
    readonly busy: boolean;
    readonly clear: () => void;
    /**
     * Runs an action over the selection. The bar shows it working; then the rows it did are
     * unchecked, and the ones it reports in `failed` stay checked, marked and explained, ready
     * for another try. An action that throws failed on every row.
     */
    readonly run: (action: () => TableBulkResult | void | Promise<TableBulkResult | void>) => Promise<TableBulkOutcome>;
}
/** What a caller-owned `cell` snippet receives for one read-only body cell. */
export interface TableCellContext<Row extends TableRow = TableRow> {
    column: TableColumn<Row>;
    row: Row;
    /** The displayed value, staged changes included. */
    value: unknown;
    /** The column's formatted text for `value`. */
    text: string;
    /** Resolved detail-page URL from `rowHref`, when configured. */
    href?: string;
}
/** Read-only state supplied to caller-owned Table toolbar actions. */
export interface TableActionsContext {
    /** Locally, all matching rows across pages. In server mode, only the supplied page. Staged edits are supplied in changes. */
    rows: readonly TableRow[];
    /** Source rows on the current page, including virtualized rows outside the viewport. */
    pageRows: readonly TableRow[];
    /** Caller-controlled selection, or null when nothing is selected. */
    selectedRow: TableRowKey | null;
    /** Current immutable staged edits, for save or export actions. */
    changes: readonly TableChange[];
    /** Active column filters. */
    filters: TableFilters;
    /** Active sort, or null for source order. */
    sort: TableSort | null;
}
export interface TableColumn<Row extends TableRow = TableRow> {
    /** Stable property key used to read this column from a row. */
    key: keyof Row & string;
    /** Visible column heading. */
    header: string;
    /** Include this column in the sort cycle. */
    sortable?: boolean;
    /** Server sort field for this column. Defaults to key. */
    sortField?: string;
    /** Server filter field for this column. Defaults to key. */
    filterField?: string;
    /** Include a text field for this column in the filter row. */
    filterable?: boolean;
    /** Example query shown in this column's empty filter field. */
    filterPlaceholder?: string;
    /** Inline alignment. `end` also sets tabular numerals, for quantities that compare by column. */
    align?: TableColumnAlign;
    /** Marks this column as the row's primary link target when `rowHref` is provided. */
    primaryLink?: boolean;
    /** Pins this column to the start or end edge during horizontal scroll. */
    pin?: TableColumnPin;
    /** Allow this column to enter edit mode when the Table has editing capability. */
    editable?: boolean;
    /** Caller-owned comparison for values in this column. */
    compare?: (left: unknown, right: unknown, leftRow: Row, rightRow: Row) => number;
    /** Caller-owned filter predicate. The query has already been trimmed. */
    filter?: (value: unknown, query: string, row: Row) => boolean;
    /** Convert an editor's text back to the row's value type. */
    parse?: (input: string, previous: unknown, row: Row) => unknown;
    /** Format a value for read-only display and the initial editor text. */
    format?: (value: unknown, row: Row) => string;
}
/** Apply table-wide controls by local column key, leaving the source model untouched. */
export declare function configureTableColumns(columns: readonly TableColumn[], sortableFields?: readonly string[], filterableFields?: readonly string[], columnOrder?: readonly string[]): readonly TableColumn[];
/** Resolve the field used in a local or server-side query. */
export declare function tableQueryField(column: TableColumn, operation: "sort" | "filter", remote: boolean): string;
/** Translate an uncontrolled initial sort from the local column key to the active query field. */
export declare function initialTableSort(columns: readonly TableColumn[], sort: TableSort | undefined, remote: boolean): TableSort | null;
export type TableFilters = Readonly<Record<string, string | undefined>>;
export interface PaginationOptions {
    /** One-based requested page. Out-of-range values are clamped. */
    page: number;
    pageSize: number;
}
export interface PaginatedRows<Row> {
    rows: readonly Row[];
    page: number;
    pageSize: number;
    pageCount: number;
    total: number;
    /** Zero-based inclusive index in the unpaginated collection. */
    start: number;
    /** Zero-based exclusive index in the unpaginated collection. */
    end: number;
}
export interface VirtualWindowOptions {
    scrollTop: number;
    viewportHeight: number;
    rowHeight: number;
    overscan?: number;
}
export interface VirtualWindow<Row> {
    items: readonly Row[];
    /** Zero-based inclusive row index. */
    start: number;
    /** Zero-based exclusive row index. */
    end: number;
    offsetTop: number;
    offsetBottom: number;
    totalHeight: number;
}
export interface TableChange<Value = unknown> {
    rowKey: TableRowKey;
    columnKey: string;
    previous: Value;
    value: Value;
}
/** Return a stably sorted copy. Missing columns or sort state leave the caller order intact. */
export declare function sortRows<Row extends TableRow>(rows: readonly Row[], columns: readonly TableColumn<Row>[], sort: TableSort | null | undefined): readonly Row[];
/** Apply every non-empty column query with AND semantics without mutating rows. */
export declare function filterRows<Row extends TableRow>(rows: readonly Row[], columns: readonly TableColumn<Row>[], filters: TableFilters | null | undefined): readonly Row[];
/** Slice a one-based page and report the clamped paging state. */
export declare function paginateRows<Row>(rows: readonly Row[], options: PaginationOptions, totalRows?: number): PaginatedRows<Row>;
/** Compute an overscanned fixed-height window; the returned end is exclusive. */
export declare function virtualWindow<Row>(rows: readonly Row[], options: VirtualWindowOptions): VirtualWindow<Row>;
/**
 * Add or replace one cell change. Returning a value to its original state removes that cell
 * from the change-set; the original `previous` value survives repeated edits.
 */
export declare function stageChange<Value>(changes: readonly TableChange[], next: TableChange<Value>): readonly TableChange[];
/** Read a staged value when present, otherwise return the caller-owned row value. */
export declare function valueWithChanges(value: unknown, changes: readonly TableChange[], rowKey: TableRowKey, columnKey: string): unknown;
/** Materialize a change-set into new objects, leaving untouched rows referentially intact. */
export declare function applyChanges<Row extends TableRow>(rows: readonly Row[], changes: readonly TableChange[], rowKey: (row: Row, index: number) => TableRowKey): readonly Row[];
/** Apply active faceted filters with AND across facets and OR across options of the same facet. */
export declare function filterByFacets<Row extends TableRow>(rows: readonly Row[], facets: readonly TableFacet[] | undefined, selection: TableFacetSelection | undefined): readonly Row[];
/** Group rows by a column key while preserving encounter order. */
export declare function groupTableRows<Row extends TableRow>(rows: readonly Row[], groupBy: string | null | undefined): readonly TableRowGroup<Row>[];
/** Serialize rows and visible columns to RFC 4180 CSV text. */
export declare function rowsToCsv<Row extends TableRow>(rows: readonly Row[], columns: readonly TableColumn<Row>[]): string;
/** Serialize rows and visible columns to a GitHub-flavored Markdown table. */
export declare function rowsToMarkdown<Row extends TableRow>(rows: readonly Row[], columns: readonly TableColumn<Row>[]): string;
