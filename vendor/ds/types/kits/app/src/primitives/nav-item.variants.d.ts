import { type VariantProps } from "@reddb-io/design-system/base/recipes";
export declare const navItem: import("tailwind-variants").TVReturnType<{
    current: {
        /** Where you are. */
        readonly true: {
            readonly root: "border-foreground bg-state-selected font-medium text-foreground";
        };
        /** Everywhere else you could go. */
        readonly false: {
            readonly root: "border-transparent bg-transparent text-ink-muted";
        };
    };
    disabled: {
        /** Present, visibly unavailable, and unreachable by pointer or by tab. */
        readonly true: {
            readonly root: "pointer-events-none opacity-50";
        };
        readonly false: {
            readonly root: "";
        };
    };
}, {
    root: string;
    icon: string;
    label: string;
    trailing: string;
}, undefined, {
    size: {
        xs: {
            root: string;
            glyph: string;
        };
        sm: {
            root: string;
            glyph: string;
        };
        md: {
            root: string;
            glyph: string;
        };
        lg: {
            root: string;
            glyph: string;
        };
        xl: {
            root: string;
            glyph: string;
        };
    };
}, {
    root: string;
    glyph: string;
}, import("tailwind-variants").TVReturnType<{
    size: {
        xs: {
            root: string;
            glyph: string;
        };
        sm: {
            root: string;
            glyph: string;
        };
        md: {
            root: string;
            glyph: string;
        };
        lg: {
            root: string;
            glyph: string;
        };
        xl: {
            root: string;
            glyph: string;
        };
    };
}, {
    root: string;
    glyph: string;
}, undefined, {
    size: {
        xs: {
            root: string;
            glyph: string;
        };
        sm: {
            root: string;
            glyph: string;
        };
        md: {
            root: string;
            glyph: string;
        };
        lg: {
            root: string;
            glyph: string;
        };
        xl: {
            root: string;
            glyph: string;
        };
    };
}, {
    root: string;
    glyph: string;
}, import("tailwind-variants").TVReturnTypeLike<{
    size: {
        xs: {
            root: string;
            glyph: string;
        };
        sm: {
            root: string;
            glyph: string;
        };
        md: {
            root: string;
            glyph: string;
        };
        lg: {
            root: string;
            glyph: string;
        };
        xl: {
            root: string;
            glyph: string;
        };
    };
}, {
    root: string;
    glyph: string;
}>>>;
export type NavItemVariants = VariantProps<typeof navItem>;
