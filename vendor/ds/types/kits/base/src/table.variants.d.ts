import { type VariantProps } from "./tv";
export declare const table: import("tailwind-variants").TVReturnType<{
    dividers: {
        none: {
            header: string;
            row: string;
            bodyRow: string;
            cell: string;
            table: string;
        };
        horizontal: {
            header: string;
            row: string;
            bodyRow: string;
            head: string;
            table: string;
        };
        grid: {
            header: string;
            row: string;
            bodyRow: string;
            head: string;
            cell: string;
            table: string;
        };
    };
    striped: {
        true: {
            bodyRow: string;
        };
    };
    size: {
        xs: {
            root: string;
            head: string;
            cell: string;
        };
        sm: {
            root: string;
            head: string;
            cell: string;
        };
        md: {
            root: string;
            head: string;
            cell: string;
        };
        lg: {
            root: string;
            head: string;
            cell: string;
        };
        xl: {
            root: string;
            head: string;
            cell: string;
        };
    };
}, {
    root: string;
    table: string;
    caption: string;
    header: string;
    row: string;
    bodyRow: string;
    head: string;
    cell: string;
}, undefined, {
    dividers: {
        none: {
            header: string;
            row: string;
            bodyRow: string;
            cell: string;
            table: string;
        };
        horizontal: {
            header: string;
            row: string;
            bodyRow: string;
            head: string;
            table: string;
        };
        grid: {
            header: string;
            row: string;
            bodyRow: string;
            head: string;
            cell: string;
            table: string;
        };
    };
    striped: {
        true: {
            bodyRow: string;
        };
    };
    size: {
        xs: {
            root: string;
            head: string;
            cell: string;
        };
        sm: {
            root: string;
            head: string;
            cell: string;
        };
        md: {
            root: string;
            head: string;
            cell: string;
        };
        lg: {
            root: string;
            head: string;
            cell: string;
        };
        xl: {
            root: string;
            head: string;
            cell: string;
        };
    };
}, {
    root: string;
    table: string;
    caption: string;
    header: string;
    row: string;
    bodyRow: string;
    head: string;
    cell: string;
}, import("tailwind-variants").TVReturnTypeLike<{
    dividers: {
        none: {
            header: string;
            row: string;
            bodyRow: string;
            cell: string;
            table: string;
        };
        horizontal: {
            header: string;
            row: string;
            bodyRow: string;
            head: string;
            table: string;
        };
        grid: {
            header: string;
            row: string;
            bodyRow: string;
            head: string;
            cell: string;
            table: string;
        };
    };
    striped: {
        true: {
            bodyRow: string;
        };
    };
    size: {
        xs: {
            root: string;
            head: string;
            cell: string;
        };
        sm: {
            root: string;
            head: string;
            cell: string;
        };
        md: {
            root: string;
            head: string;
            cell: string;
        };
        lg: {
            root: string;
            head: string;
            cell: string;
        };
        xl: {
            root: string;
            head: string;
            cell: string;
        };
    };
}, {
    root: string;
    table: string;
    caption: string;
    header: string;
    row: string;
    bodyRow: string;
    head: string;
    cell: string;
}>>;
export type TableVariants = VariantProps<typeof table>;
export type TableDividers = NonNullable<TableVariants["dividers"]>;
/** A Table row height: `xs` (row-xs), `sm` (row-sm), `md` (row-md, the table row; the default), `lg` (control-2xl) or `xl` (row-lg, for two lines). */
export type TableSize = NonNullable<TableVariants["size"]>;
/** The Table row sizes, smallest first. */
export declare const TABLE_SIZES: readonly ["xs", "sm", "md", "lg", "xl"];
