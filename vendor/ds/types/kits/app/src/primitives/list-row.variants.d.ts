import { type VariantProps } from "@reddb-io/design-system/base/recipes";
export declare const listRow: import("tailwind-variants").TVReturnType<{
    interactive: {
        readonly true: {
            readonly root: "cursor-pointer transition-none";
        };
        readonly false: {
            readonly root: "";
        };
    };
    selected: {
        /** The row this list is currently about. */
        readonly true: {
            readonly root: "bg-state-selected";
            readonly title: "font-medium text-foreground";
        };
        readonly false: {
            readonly root: "";
        };
    };
    /** A row that holds an action rail: the root positions the stretched target. */
    split: {
        true: {
            root: string;
        };
        false: {
            root: string;
        };
    };
}, {
    root: string;
    leading: string;
    indent: string;
    text: string;
    title: string;
    description: string;
    trailing: string;
    main: string;
    action: string;
}, undefined, {
    size: {
        xs: {
            root: string;
        };
        sm: {
            root: string;
        };
        md: {
            root: string;
        };
        lg: {
            root: string;
        };
    };
}, {
    root: string;
    leading: string;
    text: string;
    title: string;
    description: string;
    trailing: string;
    action: string;
}, import("tailwind-variants").TVReturnType<{
    size: {
        xs: {
            root: string;
        };
        sm: {
            root: string;
        };
        md: {
            root: string;
        };
        lg: {
            root: string;
        };
    };
}, {
    root: string;
    leading: string;
    text: string;
    title: string;
    description: string;
    trailing: string;
    action: string;
}, undefined, {
    size: {
        xs: {
            root: string;
        };
        sm: {
            root: string;
        };
        md: {
            root: string;
        };
        lg: {
            root: string;
        };
    };
}, {
    root: string;
    leading: string;
    text: string;
    title: string;
    description: string;
    trailing: string;
    action: string;
}, import("tailwind-variants").TVReturnTypeLike<{
    size: {
        xs: {
            root: string;
        };
        sm: {
            root: string;
        };
        md: {
            root: string;
        };
        lg: {
            root: string;
        };
    };
}, {
    root: string;
    leading: string;
    text: string;
    title: string;
    description: string;
    trailing: string;
    action: string;
}>>>;
export type ListRowVariants = VariantProps<typeof listRow>;
export type ListRowSize = NonNullable<ListRowVariants["size"]>;
export declare const LIST_ROW_SIZES: readonly ["xs", "sm", "md", "lg"];
