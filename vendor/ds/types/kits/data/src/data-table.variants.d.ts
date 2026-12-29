import { type VariantProps } from "@reddb-io/design-system/base/recipes";
export declare const dataTable: import("tailwind-variants").TVReturnType<{
    [key: string]: {
        [key: string]: import("tailwind-variants").ClassValue | {
            head?: import("tailwind-variants").ClassValue;
            cell?: import("tailwind-variants").ClassValue;
            frame?: import("tailwind-variants").ClassValue;
            row?: import("tailwind-variants").ClassValue;
        };
    };
} | {
    size: {
        xs: import("tailwind-variants").ClassValue | {
            head?: import("tailwind-variants").ClassValue;
            cell?: import("tailwind-variants").ClassValue;
            frame?: import("tailwind-variants").ClassValue;
            row?: import("tailwind-variants").ClassValue;
        };
        sm: import("tailwind-variants").ClassValue | {
            head?: import("tailwind-variants").ClassValue;
            cell?: import("tailwind-variants").ClassValue;
            frame?: import("tailwind-variants").ClassValue;
            row?: import("tailwind-variants").ClassValue;
        };
        md: import("tailwind-variants").ClassValue | {
            head?: import("tailwind-variants").ClassValue;
            cell?: import("tailwind-variants").ClassValue;
            frame?: import("tailwind-variants").ClassValue;
            row?: import("tailwind-variants").ClassValue;
        };
        lg: import("tailwind-variants").ClassValue | {
            head?: import("tailwind-variants").ClassValue;
            cell?: import("tailwind-variants").ClassValue;
            frame?: import("tailwind-variants").ClassValue;
            row?: import("tailwind-variants").ClassValue;
        };
        xl: import("tailwind-variants").ClassValue | {
            head?: import("tailwind-variants").ClassValue;
            cell?: import("tailwind-variants").ClassValue;
            frame?: import("tailwind-variants").ClassValue;
            row?: import("tailwind-variants").ClassValue;
        };
    };
    summary: {
        false: import("tailwind-variants").ClassValue | {
            head?: import("tailwind-variants").ClassValue;
            cell?: import("tailwind-variants").ClassValue;
            frame?: import("tailwind-variants").ClassValue;
            row?: import("tailwind-variants").ClassValue;
        };
        true: import("tailwind-variants").ClassValue | {
            head?: import("tailwind-variants").ClassValue;
            cell?: import("tailwind-variants").ClassValue;
            frame?: import("tailwind-variants").ClassValue;
            row?: import("tailwind-variants").ClassValue;
        };
    };
}, {
    frame: string;
    head: string;
    row: string;
    cell: string;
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
}, import("tailwind-variants").TVReturnType<{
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
}>>>;
export type DataTableVariants = VariantProps<typeof dataTable>;
/** A DataTable row height: `xs` (row-xs), `sm` (row-sm), `md` (the table row, the default), `lg` (control-2xl) or `xl` (row-lg, for two lines). */
export type DataTableSize = "xs" | "sm" | "md" | "lg" | "xl";
/** Every DataTable size, smallest first. */
export declare const DATA_TABLE_SIZES: readonly ["xs", "sm", "md", "lg", "xl"];
