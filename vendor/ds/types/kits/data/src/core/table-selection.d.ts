import type { TableBulkFailure, TableBulkOutcome, TableBulkResult, TableFacetSelection, TableFilters, TableRowKey } from "../table";
/** What the checked rows amount to for the current search, filters and page. */
export interface TableSelection {
    /** The checked rows an action reaches: the ones the filters still show, on any page. */
    readonly keys: readonly TableRowKey[];
    /** Checked rows the filters hide now. They stay checked, and no action reaches them. */
    readonly hiddenKeys: readonly TableRowKey[];
    /** How many rows an action covers. */
    readonly count: number;
    /** The header checkbox: no row of the page, some of them, or every one. */
    readonly page: "none" | "some" | "all";
    /** The person chose every matching row of a server result, loaded or not. */
    readonly allMatching: boolean;
    /** How many rows "select all" would cover, when the page is checked and more rows match. */
    readonly offer: number | null;
}
export interface TableSelectionInput {
    /** The checked keys, as the caller or the table holds them. */
    readonly checked: readonly TableRowKey[];
    readonly pageKeys: readonly TableRowKey[];
    /** Every row that matches, across pages; null when the server holds the other pages. */
    readonly matchingKeys: readonly TableRowKey[] | null;
    /** Every row the caller supplied, matching or not; null with server pages. */
    readonly sourceKeys: readonly TableRowKey[] | null;
    readonly allMatching: boolean;
    /** Rows the server says match. */
    readonly total: number;
    /** The caller's action can run by query, so a server result may offer every matching row. */
    readonly selectAllMatching: boolean;
}
/**
 * An action only ever reaches rows the filters show. A checked row the filters hide keeps
 * its check and is counted apart, and one the caller has removed no longer counts.
 */
export declare function tableSelection(input: TableSelectionInput): TableSelection;
/** The header checkbox: checks the rest of the page, or clears a page that is all checked. */
export declare function togglePage(checked: readonly TableRowKey[], pageKeys: readonly TableRowKey[]): readonly TableRowKey[];
/** One row's checkbox. Out of "every matching row", unchecking one leaves the rest of the page. */
export declare function toggleRow(checked: readonly TableRowKey[], pageKeys: readonly TableRowKey[], key: TableRowKey, allMatching: boolean): readonly TableRowKey[];
/** Identifies what matches, so a server result can drop checks made under another query. */
export declare function selectionQuery(search: string, filters: TableFilters, facets: TableFacetSelection): string;
/** Runs the caller's action and reads what it left undone; a throw is every row's failure. */
export declare function runBulkAction(keys: readonly TableRowKey[], count: number, action: () => TableBulkResult | void | Promise<TableBulkResult | void>): Promise<TableBulkOutcome>;
/** After an action: what it did is unchecked, what failed stays checked for another try. */
export declare function afterBulkAction(checked: readonly TableRowKey[], ran: readonly TableRowKey[], allMatching: boolean, outcome: TableBulkOutcome): readonly TableRowKey[];
/** The failures still worth showing: a row that was unchecked, or is gone, takes its failure along. */
export declare function liveFailures(outcome: TableBulkOutcome | null, checked: readonly TableRowKey[], sourceKeys: readonly TableRowKey[] | null): readonly TableBulkFailure[];
/** "22 done, 3 failed: In use (2), No permission". Reasons are grouped; past three, the rest is counted. */
export declare function outcomeText(done: number, failures: readonly TableBulkFailure[]): string;
