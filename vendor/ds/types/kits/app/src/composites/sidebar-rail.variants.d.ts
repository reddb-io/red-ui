import { type VariantProps } from "@reddb-io/design-system/base/recipes";
/** Token-only rail appearance; SidebarRail.svelte owns focus and selection emission. */
export declare const sidebarRail: import("tailwind-variants").TVReturnType<{
    indicator: {
        bar: {
            current: string;
        };
        tint: {
            current: string;
        };
    };
    labelled: {
        false: {
            entry: string;
        };
        true: {
            root: string;
            entry: string;
            item: string;
            face: string;
            badgeAnchor: string;
            statusAnchor: string;
            list: string;
        };
    };
}, {
    root: string;
    region: string;
    middle: string;
    badgeAnchor: string;
    statusAnchor: string;
    badge: string;
    face: string;
    label: string;
    divider: string;
    foot: string;
    list: string;
    entry: string;
    item: string;
    fallback: string;
    current: string;
    currentGlyph: string;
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
        };
    };
    indicator: {
        bar: {};
        tint: {
            current: string;
            currentGlyph: string;
        };
    };
    labelled: {
        false: {};
        true: {
            region: string;
            list: string;
            item: string;
        };
    };
}, {
    root: string;
    region: string;
    list: string;
    item: string;
    current: string;
    glyph: string;
    currentGlyph: string;
    label: string;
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
        };
    };
    indicator: {
        bar: {};
        tint: {
            current: string;
            currentGlyph: string;
        };
    };
    labelled: {
        false: {};
        true: {
            region: string;
            list: string;
            item: string;
        };
    };
}, {
    root: string;
    region: string;
    list: string;
    item: string;
    current: string;
    glyph: string;
    currentGlyph: string;
    label: string;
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
        };
    };
    indicator: {
        bar: {};
        tint: {
            current: string;
            currentGlyph: string;
        };
    };
    labelled: {
        false: {};
        true: {
            region: string;
            list: string;
            item: string;
        };
    };
}, {
    root: string;
    region: string;
    list: string;
    item: string;
    current: string;
    glyph: string;
    currentGlyph: string;
    label: string;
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
        };
    };
    indicator: {
        bar: {};
        tint: {
            current: string;
            currentGlyph: string;
        };
    };
    labelled: {
        false: {};
        true: {
            region: string;
            list: string;
            item: string;
        };
    };
}, {
    root: string;
    region: string;
    list: string;
    item: string;
    current: string;
    glyph: string;
    currentGlyph: string;
    label: string;
}>>>;
export type SidebarRailVariants = VariantProps<typeof sidebarRail>;
/** The rail's size, relative to Density: `xs`, `sm`, `md` (the default), `lg` or `xl`. */
export type SidebarRailSize = NonNullable<SidebarRailVariants["size"]>;
export declare const SIDEBAR_RAIL_SIZES: readonly ["xs", "sm", "md", "lg", "xl"];
/** How the current destination is marked: `bar` (the default) or `tint`. */
export type SidebarRailIndicator = NonNullable<SidebarRailVariants["indicator"]>;
export declare const SIDEBAR_RAIL_INDICATORS: readonly ["bar", "tint"];
/** A destination's classes: its item, with the Spec's `current` merged over it when it is the current one. */
export declare function sidebarRailItemClass(styles: {
    item: (props?: {
        class?: string;
    }) => string;
    current: () => string;
}, current: boolean): string;
/** A destination icon's classes: its glyph, with the Spec's `currentGlyph` mark merged over it when it is the current one. Initials take the glyph alone. */
export declare function sidebarRailGlyphClass(styles: {
    glyph: (props?: {
        class?: string;
    }) => string;
    currentGlyph: () => string;
}, current: boolean): string;
