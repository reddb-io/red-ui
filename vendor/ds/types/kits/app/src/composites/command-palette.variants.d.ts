import { type VariantProps } from "@reddb-io/design-system/base/recipes";
/**
 * Token-only layout around the canonical Popover and Combobox appearances. The
 * CommandPalette Spec owns each group's rhythm, the heading's ink and inset,
 * and each command row's line, type role and five sizes; the slots here add
 * the surface's width and inset, the list's scroll and the highlighted row's
 * description ink.
 */
export declare const commandPalette: import("tailwind-variants").TVReturnType<{
    [key: string]: {
        [key: string]: import("tailwind-variants").ClassValue | {
            root?: import("tailwind-variants").ClassValue;
            content?: import("tailwind-variants").ClassValue;
            description?: import("tailwind-variants").ClassValue;
            search?: import("tailwind-variants").ClassValue;
            list?: import("tailwind-variants").ClassValue;
            identity?: import("tailwind-variants").ClassValue;
        };
    };
} | {
    size: {
        xs: import("tailwind-variants").ClassValue | {
            root?: import("tailwind-variants").ClassValue;
            content?: import("tailwind-variants").ClassValue;
            description?: import("tailwind-variants").ClassValue;
            search?: import("tailwind-variants").ClassValue;
            list?: import("tailwind-variants").ClassValue;
            identity?: import("tailwind-variants").ClassValue;
        };
        sm: import("tailwind-variants").ClassValue | {
            root?: import("tailwind-variants").ClassValue;
            content?: import("tailwind-variants").ClassValue;
            description?: import("tailwind-variants").ClassValue;
            search?: import("tailwind-variants").ClassValue;
            list?: import("tailwind-variants").ClassValue;
            identity?: import("tailwind-variants").ClassValue;
        };
        md: import("tailwind-variants").ClassValue | {
            root?: import("tailwind-variants").ClassValue;
            content?: import("tailwind-variants").ClassValue;
            description?: import("tailwind-variants").ClassValue;
            search?: import("tailwind-variants").ClassValue;
            list?: import("tailwind-variants").ClassValue;
            identity?: import("tailwind-variants").ClassValue;
        };
        lg: import("tailwind-variants").ClassValue | {
            root?: import("tailwind-variants").ClassValue;
            content?: import("tailwind-variants").ClassValue;
            description?: import("tailwind-variants").ClassValue;
            search?: import("tailwind-variants").ClassValue;
            list?: import("tailwind-variants").ClassValue;
            identity?: import("tailwind-variants").ClassValue;
        };
        xl: import("tailwind-variants").ClassValue | {
            root?: import("tailwind-variants").ClassValue;
            content?: import("tailwind-variants").ClassValue;
            description?: import("tailwind-variants").ClassValue;
            search?: import("tailwind-variants").ClassValue;
            list?: import("tailwind-variants").ClassValue;
            identity?: import("tailwind-variants").ClassValue;
        };
    };
}, {
    root: string;
    content: string;
    search: string;
    list: string;
    identity: string;
    description: string;
}, undefined, {
    size: {
        xs: {
            item: string;
            heading: string;
        };
        sm: {
            item: string;
            heading: string;
        };
        md: {
            item: string;
            heading: string;
        };
        lg: {
            item: string;
            heading: string;
        };
        xl: {
            item: string;
            heading: string;
            description: string;
        };
    };
}, {
    group: string;
    heading: string;
    item: string;
    identity: string;
    description: string;
    keys: string;
}, import("tailwind-variants").TVReturnType<{
    size: {
        xs: {
            item: string;
            heading: string;
        };
        sm: {
            item: string;
            heading: string;
        };
        md: {
            item: string;
            heading: string;
        };
        lg: {
            item: string;
            heading: string;
        };
        xl: {
            item: string;
            heading: string;
            description: string;
        };
    };
}, {
    group: string;
    heading: string;
    item: string;
    identity: string;
    description: string;
    keys: string;
}, undefined, {
    size: {
        xs: {
            item: string;
            heading: string;
        };
        sm: {
            item: string;
            heading: string;
        };
        md: {
            item: string;
            heading: string;
        };
        lg: {
            item: string;
            heading: string;
        };
        xl: {
            item: string;
            heading: string;
            description: string;
        };
    };
}, {
    group: string;
    heading: string;
    item: string;
    identity: string;
    description: string;
    keys: string;
}, import("tailwind-variants").TVReturnTypeLike<{
    size: {
        xs: {
            item: string;
            heading: string;
        };
        sm: {
            item: string;
            heading: string;
        };
        md: {
            item: string;
            heading: string;
        };
        lg: {
            item: string;
            heading: string;
        };
        xl: {
            item: string;
            heading: string;
            description: string;
        };
    };
}, {
    group: string;
    heading: string;
    item: string;
    identity: string;
    description: string;
    keys: string;
}>>>;
export type CommandPaletteVariants = VariantProps<typeof commandPalette>;
/** A command row's size, relative to Density: `md` is the default. */
export type CommandPaletteSize = NonNullable<CommandPaletteVariants["size"]>;
/** Every CommandPalette size, smallest first. */
export declare const COMMAND_PALETTE_SIZES: readonly ["xs", "sm", "md", "lg", "xl"];
