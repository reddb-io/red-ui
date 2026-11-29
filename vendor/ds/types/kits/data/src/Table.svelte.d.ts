export { applyChanges, filterRows, paginateRows, sortRows, stageChange, valueWithChanges, virtualWindow, } from "./table";
export type { PaginatedRows, PaginationOptions, SortDirection, TableActionsContext, TableCellContext, TableChange, TableColumn, TableColumnAlign, TableFilters, TableRow, TableRowKey, TableSort, VirtualWindow, VirtualWindowOptions, } from "./table";
declare const Table: import("svelte").Component<$$ComponentProps, {}, "">;
type Table = ReturnType<typeof Table>;
export default Table;
