export type { TableCellValue, TableColumn, TableRow, TableCellContext } from "./core/table";
import type { TableColumn, TableRow, TableCellContext } from "./core/table";
import type { Snippet } from "svelte";
import type { HTMLTableAttributes } from "svelte/elements";
interface Props extends Omit<HTMLTableAttributes, "children" | "class"> {
    /** Required visible name for the table. */
    caption: string;
    /** Columns rendered in this order with native column-header scope. */
    columns: readonly TableColumn[];
    /** Caller-owned tabular values. */
    rows: readonly TableRow[];
    /** Column key whose body cells are native row headers. Defaults to the first column. */
    rowHeader?: string;
    /** Caller-owned rendering for each cell; native cell relationships remain Table-owned. */
    cell?: Snippet<[TableCellContext]>;
    /** Extra classes merged onto the native table. */
    class?: string;
    /** Extra classes merged onto the responsive scroll region. */
    containerClass?: string;
    /** Extra classes merged onto the `<caption>`, over its own. */
    captionClass?: string;
    /** Extra classes merged onto the `<thead>`, over its own. */
    headerClass?: string;
    /** Extra classes merged onto every row, the header row and each body row. */
    rowClass?: string;
    /** Extra classes merged onto each column header cell. */
    headClass?: string;
    /** Extra classes merged onto each body cell, row-header cells included. */
    cellClass?: string;
}
declare const Table: import("svelte").Component<Props, {}, "">;
type Table = ReturnType<typeof Table>;
export default Table;
