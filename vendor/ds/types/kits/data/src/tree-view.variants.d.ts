import { type VariantProps } from "@reddb-io/design-system/base/recipes";
export declare const treeView: import("tailwind-variants").TVReturnType<{
    landing: {
        before: {
            drop: string;
        };
        after: {
            drop: string;
        };
        inside: {
            drop: string;
        };
    };
}, {
    root: string;
    row: string;
    content: string;
    twisty: string;
    drop: string;
}, undefined, {
    size: {
        "2xs": {
            row: string;
        };
        xs: {
            row: string;
        };
        sm: {
            row: string;
        };
        md: {
            row: string;
        };
        lg: {
            row: string;
        };
        xl: {
            row: string;
        };
    };
}, {
    root: string;
    row: string;
}, import("tailwind-variants").TVReturnType<{
    size: {
        "2xs": {
            row: string;
        };
        xs: {
            row: string;
        };
        sm: {
            row: string;
        };
        md: {
            row: string;
        };
        lg: {
            row: string;
        };
        xl: {
            row: string;
        };
    };
}, {
    root: string;
    row: string;
}, undefined, {
    size: {
        "2xs": {
            row: string;
        };
        xs: {
            row: string;
        };
        sm: {
            row: string;
        };
        md: {
            row: string;
        };
        lg: {
            row: string;
        };
        xl: {
            row: string;
        };
    };
}, {
    root: string;
    row: string;
}, import("tailwind-variants").TVReturnTypeLike<{
    size: {
        "2xs": {
            row: string;
        };
        xs: {
            row: string;
        };
        sm: {
            row: string;
        };
        md: {
            row: string;
        };
        lg: {
            row: string;
        };
        xl: {
            row: string;
        };
    };
}, {
    root: string;
    row: string;
}>>>;
export type TreeViewVariants = VariantProps<typeof treeView>;
/** A TreeView row size: `2xs`, `xs`, `sm` (the default) or `md` on the row-height roles, or `lg` or `xl` at the heading's size. */
export type TreeViewSize = "2xs" | "xs" | "sm" | "md" | "lg" | "xl";
/** The TreeView row sizes, smallest first. */
export declare const TREE_VIEW_SIZES: readonly ["2xs", "xs", "sm", "md", "lg", "xl"];
/** The size of a tree's placeholder: a ListRow of that size is as tall as the tree's row, down to `xs`. */
export declare const TREE_VIEW_PLACEHOLDER_SIZES: {
    readonly "2xs": "xs";
    readonly xs: "xs";
    readonly sm: "sm";
    readonly md: "md";
    readonly lg: "lg";
    readonly xl: "xl";
};
