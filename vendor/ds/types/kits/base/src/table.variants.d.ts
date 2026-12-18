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
            row: string;
            bodyRow: string;
            table: string;
        };
        grid: {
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
            row: string;
            bodyRow: string;
            table: string;
        };
        grid: {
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
            row: string;
            bodyRow: string;
            table: string;
        };
        grid: {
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
