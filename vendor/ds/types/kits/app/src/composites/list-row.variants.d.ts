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
    /**
     * A transient lock: the row and its action rail stop taking the pointer and
     * the row stays at full strength, over the quiet control's `aria-disabled` fade.
     */
    inert: {
        true: {
            root: string;
            main: string;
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
    count: string;
    indicator: string;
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
        xl: {
            root: string;
            title: string;
            description: string;
            count: string;
        };
    };
    variant: {
        list: {
            root: string;
        };
        nav: {
            root: string;
        };
        group: {
            root: string;
            title: string;
        };
    };
}, {
    root: string;
    leading: string;
    text: string;
    title: string;
    description: string;
    trailing: string;
    count: string;
    indicator: string;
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
        xl: {
            root: string;
            title: string;
            description: string;
            count: string;
        };
    };
    variant: {
        list: {
            root: string;
        };
        nav: {
            root: string;
        };
        group: {
            root: string;
            title: string;
        };
    };
}, {
    root: string;
    leading: string;
    text: string;
    title: string;
    description: string;
    trailing: string;
    count: string;
    indicator: string;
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
        xl: {
            root: string;
            title: string;
            description: string;
            count: string;
        };
    };
    variant: {
        list: {
            root: string;
        };
        nav: {
            root: string;
        };
        group: {
            root: string;
            title: string;
        };
    };
}, {
    root: string;
    leading: string;
    text: string;
    title: string;
    description: string;
    trailing: string;
    count: string;
    indicator: string;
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
        xl: {
            root: string;
            title: string;
            description: string;
            count: string;
        };
    };
    variant: {
        list: {
            root: string;
        };
        nav: {
            root: string;
        };
        group: {
            root: string;
            title: string;
        };
    };
}, {
    root: string;
    leading: string;
    text: string;
    title: string;
    description: string;
    trailing: string;
    count: string;
    indicator: string;
    action: string;
}>>>;
export type ListRowVariants = VariantProps<typeof listRow>;
export type ListRowSize = NonNullable<ListRowVariants["size"]>;
export type ListRowVariant = NonNullable<ListRowVariants["variant"]>;
export declare const LIST_ROW_SIZES: readonly ["xs", "sm", "md", "lg", "xl"];
export declare const LIST_ROW_VARIANTS: readonly ["list", "nav", "group"];
/** The Density icon sizes a leading rail can take, by name. */
export declare const LIST_ROW_LEADING_WIDTHS: readonly ["icon-sm", "icon-md", "icon-lg", "icon-xl"];
/** A leading rail's width: a Density icon size, or a width in `ch`. */
export type ListRowLeadingWidth = (typeof LIST_ROW_LEADING_WIDTHS)[number] | `${number}ch`;
/** The CSS width a leading rail takes. */
export declare function listRowLeadingWidth(width: ListRowLeadingWidth): string;
/**
 * The size a row takes when the caller names none: `sm` for every variant, a
 * group header included, so the gap-lg above a later group alone sets the rhythm.
 * `variant` is accepted for compatibility and no longer changes the answer.
 */
export declare function listRowSize(size: ListRowSize | undefined, _variant?: ListRowVariant): ListRowSize;
