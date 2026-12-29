import { type VariantProps } from "@reddb-io/design-system/base/recipes";
export declare const dataTableSpec: import("tailwind-variants").TVReturnType<{
    size: {
        xs: {
            head: string;
            cell: string;
        };
        sm: {
            head: string;
            cell: string;
        };
        md: {};
        lg: {
            head: string;
            cell: string;
        };
        xl: {
            head: string;
            cell: string;
        };
    };
    summary: {
        false: {};
        true: {
            frame: string;
            header: string;
            head: string;
        };
    };
}, {
    frame: string;
    caption: string;
    header: string;
    head: string;
    row: string;
    cell: string;
    text: string;
}, undefined, {
    size: {
        xs: {
            head: string;
            cell: string;
        };
        sm: {
            head: string;
            cell: string;
        };
        md: {};
        lg: {
            head: string;
            cell: string;
        };
        xl: {
            head: string;
            cell: string;
        };
    };
    summary: {
        false: {};
        true: {
            frame: string;
            header: string;
            head: string;
        };
    };
}, {
    frame: string;
    caption: string;
    header: string;
    head: string;
    row: string;
    cell: string;
    text: string;
}, import("tailwind-variants").TVReturnTypeLike<{
    size: {
        xs: {
            head: string;
            cell: string;
        };
        sm: {
            head: string;
            cell: string;
        };
        md: {};
        lg: {
            head: string;
            cell: string;
        };
        xl: {
            head: string;
            cell: string;
        };
    };
    summary: {
        false: {};
        true: {
            frame: string;
            header: string;
            head: string;
        };
    };
}, {
    frame: string;
    caption: string;
    header: string;
    head: string;
    row: string;
    cell: string;
    text: string;
}>>;
export type DataTableSpecVariants = VariantProps<typeof dataTableSpec>;
export declare const DATA_TABLE_SPEC_SIZE_OPTIONS: readonly ["xs", "sm", "md", "lg", "xl"];
