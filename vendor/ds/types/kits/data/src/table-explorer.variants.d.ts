import { type VariantProps } from "@reddb-io/design-system/base/recipes";
/** The result table's size, which also sets the chrome's inline inset. */
export type TableExplorerSize = "xs" | "sm" | "md" | "lg" | "xl";
export declare const tableExplorer: import("tailwind-variants").TVReturnType<{
    [key: string]: {
        [key: string]: import("tailwind-variants").ClassValue | {
            root?: import("tailwind-variants").ClassValue;
            footer?: import("tailwind-variants").ClassValue;
            toolbar?: import("tailwind-variants").ClassValue;
            filters?: import("tailwind-variants").ClassValue;
        };
    };
} | {
    size: {
        xs: import("tailwind-variants").ClassValue | {
            root?: import("tailwind-variants").ClassValue;
            footer?: import("tailwind-variants").ClassValue;
            toolbar?: import("tailwind-variants").ClassValue;
            filters?: import("tailwind-variants").ClassValue;
        };
        sm: import("tailwind-variants").ClassValue | {
            root?: import("tailwind-variants").ClassValue;
            footer?: import("tailwind-variants").ClassValue;
            toolbar?: import("tailwind-variants").ClassValue;
            filters?: import("tailwind-variants").ClassValue;
        };
        md: import("tailwind-variants").ClassValue | {
            root?: import("tailwind-variants").ClassValue;
            footer?: import("tailwind-variants").ClassValue;
            toolbar?: import("tailwind-variants").ClassValue;
            filters?: import("tailwind-variants").ClassValue;
        };
        lg: import("tailwind-variants").ClassValue | {
            root?: import("tailwind-variants").ClassValue;
            footer?: import("tailwind-variants").ClassValue;
            toolbar?: import("tailwind-variants").ClassValue;
            filters?: import("tailwind-variants").ClassValue;
        };
        xl: import("tailwind-variants").ClassValue | {
            root?: import("tailwind-variants").ClassValue;
            footer?: import("tailwind-variants").ClassValue;
            toolbar?: import("tailwind-variants").ClassValue;
            filters?: import("tailwind-variants").ClassValue;
        };
    };
}, {
    root: string;
    toolbar: string;
    filters: string;
    footer: string;
}, undefined, {
    size: {
        xs: {
            toolbar: string;
            footer: string;
        };
        sm: {};
        md: {};
        lg: {
            toolbar: string;
            footer: string;
        };
        xl: {
            toolbar: string;
            filters: string;
            filter: string;
            footer: string;
        };
    };
}, {
    root: string;
    toolbar: string;
    filters: string;
    filter: string;
    grid: string;
    table: string;
    footer: string;
}, import("tailwind-variants").TVReturnType<{
    size: {
        xs: {
            toolbar: string;
            footer: string;
        };
        sm: {};
        md: {};
        lg: {
            toolbar: string;
            footer: string;
        };
        xl: {
            toolbar: string;
            filters: string;
            filter: string;
            footer: string;
        };
    };
}, {
    root: string;
    toolbar: string;
    filters: string;
    filter: string;
    grid: string;
    table: string;
    footer: string;
}, undefined, {
    size: {
        xs: {
            toolbar: string;
            footer: string;
        };
        sm: {};
        md: {};
        lg: {
            toolbar: string;
            footer: string;
        };
        xl: {
            toolbar: string;
            filters: string;
            filter: string;
            footer: string;
        };
    };
}, {
    root: string;
    toolbar: string;
    filters: string;
    filter: string;
    grid: string;
    table: string;
    footer: string;
}, import("tailwind-variants").TVReturnTypeLike<{
    size: {
        xs: {
            toolbar: string;
            footer: string;
        };
        sm: {};
        md: {};
        lg: {
            toolbar: string;
            footer: string;
        };
        xl: {
            toolbar: string;
            filters: string;
            filter: string;
            footer: string;
        };
    };
}, {
    root: string;
    toolbar: string;
    filters: string;
    filter: string;
    grid: string;
    table: string;
    footer: string;
}>>>;
export type TableExplorerVariants = VariantProps<typeof tableExplorer>;
