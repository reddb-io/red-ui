import { type VariantProps } from "@reddb-io/design-system/base/recipes";
/**
 * The bar at the foot of a narrow window. The Spec (bottom-navigation.spec.json)
 * owns the glyph, the count's disc, the name's type role and the room around
 * them at each size; the bar's edge and the selection rule stay here.
 */
export declare const bottomNavigation: import("tailwind-variants").TVReturnType<{
    size: {
        xs: {
            badge: string;
        };
        sm: {
            badge: string;
        };
        md: {
            badge: string;
        };
        lg: {
            badge: string;
        };
        xl: {
            badge: string;
        };
    };
}, {
    root: string;
    badge: string;
    list: string;
    entry: string;
    item: string;
}, undefined, {
    size: {
        xs: {
            list: string;
            face: string;
            badge: string;
            item: string;
        };
        sm: {
            list: string;
            face: string;
            badge: string;
            item: string;
        };
        md: {
            list: string;
            face: string;
            badge: string;
            item: string;
        };
        lg: {
            list: string;
            face: string;
            badge: string;
            item: string;
        };
        xl: {
            list: string;
            face: string;
            badge: string;
            item: string;
        };
    };
}, {
    list: string;
    entry: string;
    face: string;
    badge: string;
    item: string;
}, import("tailwind-variants").TVReturnType<{
    size: {
        xs: {
            list: string;
            face: string;
            badge: string;
            item: string;
        };
        sm: {
            list: string;
            face: string;
            badge: string;
            item: string;
        };
        md: {
            list: string;
            face: string;
            badge: string;
            item: string;
        };
        lg: {
            list: string;
            face: string;
            badge: string;
            item: string;
        };
        xl: {
            list: string;
            face: string;
            badge: string;
            item: string;
        };
    };
}, {
    list: string;
    entry: string;
    face: string;
    badge: string;
    item: string;
}, undefined, {
    size: {
        xs: {
            list: string;
            face: string;
            badge: string;
            item: string;
        };
        sm: {
            list: string;
            face: string;
            badge: string;
            item: string;
        };
        md: {
            list: string;
            face: string;
            badge: string;
            item: string;
        };
        lg: {
            list: string;
            face: string;
            badge: string;
            item: string;
        };
        xl: {
            list: string;
            face: string;
            badge: string;
            item: string;
        };
    };
}, {
    list: string;
    entry: string;
    face: string;
    badge: string;
    item: string;
}, import("tailwind-variants").TVReturnTypeLike<{
    size: {
        xs: {
            list: string;
            face: string;
            badge: string;
            item: string;
        };
        sm: {
            list: string;
            face: string;
            badge: string;
            item: string;
        };
        md: {
            list: string;
            face: string;
            badge: string;
            item: string;
        };
        lg: {
            list: string;
            face: string;
            badge: string;
            item: string;
        };
        xl: {
            list: string;
            face: string;
            badge: string;
            item: string;
        };
    };
}, {
    list: string;
    entry: string;
    face: string;
    badge: string;
    item: string;
}>>>;
/** The steps of a BottomNavigation, relative to Density; `md` is the default. */
export declare const BOTTOM_NAVIGATION_SIZES: readonly ["xs", "sm", "md", "lg", "xl"];
export type BottomNavigationVariants = VariantProps<typeof bottomNavigation>;
export type BottomNavigationSize = (typeof BOTTOM_NAVIGATION_SIZES)[number];
/** The Icon drawn at each size, on the Spec's `face`. */
export declare const BOTTOM_NAVIGATION_GLYPHS: {
    readonly xs: "sm";
    readonly sm: "md";
    readonly md: "md";
    readonly lg: "lg";
    readonly xl: "xl";
};
