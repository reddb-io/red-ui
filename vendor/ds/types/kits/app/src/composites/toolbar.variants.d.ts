import { type VariantProps } from "@reddb-io/design-system/base/recipes";
/**
 * The Toolbar from its Spec (the outline box or plain, orientation, and each size's item
 * height, inset and type), plus what only the web draws: open and pressed item states,
 * glyph-only squares, the divider and the collapsing overflow into More.
 */
export declare const toolbar: import("tailwind-variants").TVReturnType<{
    appearance: {
        outline: {
            root: string;
        };
        plain: {
            root: string;
        };
    };
    orientation: {
        horizontal: {
            root: string;
        };
        vertical: {
            root: string;
        };
    };
    size: {
        "3xs": {
            item: string;
            icon: string;
        };
        "2xs": {
            item: string;
            icon: string;
        };
        xs: {
            item: string;
            icon: string;
        };
        sm: {
            item: string;
            icon: string;
        };
        md: {
            item: string;
            icon: string;
        };
        lg: {
            item: string;
            icon: string;
        };
        xl: {
            item: string;
            icon: string;
        };
        "2xl": {
            item: string;
            icon: string;
        };
    };
    overflow: {
        wrap: "";
        collapse: "";
    };
    labels: {
        beside: {
            glyph: string;
        };
        below: {
            item: string;
            glyph: string;
            label: string;
        };
    };
}, {
    root: string;
    item: string;
    icon: string;
    divider: string;
    more: string;
    glyph: string;
    label: string;
}, undefined, {
    appearance: {
        outline: {
            root: string;
        };
        plain: {
            root: string;
        };
    };
    orientation: {
        horizontal: {
            root: string;
        };
        vertical: {
            root: string;
        };
    };
    size: {
        "3xs": {
            item: string;
        };
        "2xs": {
            item: string;
        };
        xs: {
            item: string;
        };
        sm: {
            item: string;
        };
        md: {
            item: string;
        };
        lg: {
            item: string;
        };
        xl: {
            item: string;
        };
        "2xl": {
            item: string;
        };
    };
}, {
    root: string;
    item: string;
}, import("tailwind-variants").TVReturnType<{
    appearance: {
        outline: {
            root: string;
        };
        plain: {
            root: string;
        };
    };
    orientation: {
        horizontal: {
            root: string;
        };
        vertical: {
            root: string;
        };
    };
    size: {
        "3xs": {
            item: string;
        };
        "2xs": {
            item: string;
        };
        xs: {
            item: string;
        };
        sm: {
            item: string;
        };
        md: {
            item: string;
        };
        lg: {
            item: string;
        };
        xl: {
            item: string;
        };
        "2xl": {
            item: string;
        };
    };
}, {
    root: string;
    item: string;
}, undefined, {
    appearance: {
        outline: {
            root: string;
        };
        plain: {
            root: string;
        };
    };
    orientation: {
        horizontal: {
            root: string;
        };
        vertical: {
            root: string;
        };
    };
    size: {
        "3xs": {
            item: string;
        };
        "2xs": {
            item: string;
        };
        xs: {
            item: string;
        };
        sm: {
            item: string;
        };
        md: {
            item: string;
        };
        lg: {
            item: string;
        };
        xl: {
            item: string;
        };
        "2xl": {
            item: string;
        };
    };
}, {
    root: string;
    item: string;
}, import("tailwind-variants").TVReturnTypeLike<{
    appearance: {
        outline: {
            root: string;
        };
        plain: {
            root: string;
        };
    };
    orientation: {
        horizontal: {
            root: string;
        };
        vertical: {
            root: string;
        };
    };
    size: {
        "3xs": {
            item: string;
        };
        "2xs": {
            item: string;
        };
        xs: {
            item: string;
        };
        sm: {
            item: string;
        };
        md: {
            item: string;
        };
        lg: {
            item: string;
        };
        xl: {
            item: string;
        };
        "2xl": {
            item: string;
        };
    };
}, {
    root: string;
    item: string;
}>>>;
export type ToolbarVariants = VariantProps<typeof toolbar>;
export type ToolbarAppearance = NonNullable<ToolbarVariants["appearance"]>;
export type ToolbarSize = NonNullable<ToolbarVariants["size"]>;
export type ToolbarOverflow = NonNullable<ToolbarVariants["overflow"]>;
/** Where an item's name goes: `beside` its glyph (the default) or `below` it, in tiles. */
export type ToolbarLabels = NonNullable<ToolbarVariants["labels"]>;
