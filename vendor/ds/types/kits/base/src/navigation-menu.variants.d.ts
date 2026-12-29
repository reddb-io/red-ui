import { type VariantProps } from "./tv";
export declare const navigationMenu: import("tailwind-variants").TVReturnType<{
    orientation: {
        horizontal: {
            list: string;
            control: string;
        };
        vertical: {
            list: string;
            control: string;
        };
    };
}, {
    root: string;
    list: string;
    control: string;
    content: string;
    links: string;
    link: string;
    description: string;
}, undefined, {
    size: {
        xs: {
            control: string;
            link: string;
            description: string;
        };
        sm: {
            control: string;
            link: string;
            description: string;
        };
        md: {};
        lg: {
            control: string;
        };
        xl: {
            control: string;
            link: string;
        };
    };
}, {
    control: string;
    links: string;
    link: string;
    description: string;
}, import("tailwind-variants").TVReturnType<{
    size: {
        xs: {
            control: string;
            link: string;
            description: string;
        };
        sm: {
            control: string;
            link: string;
            description: string;
        };
        md: {};
        lg: {
            control: string;
        };
        xl: {
            control: string;
            link: string;
        };
    };
}, {
    control: string;
    links: string;
    link: string;
    description: string;
}, undefined, {
    size: {
        xs: {
            control: string;
            link: string;
            description: string;
        };
        sm: {
            control: string;
            link: string;
            description: string;
        };
        md: {};
        lg: {
            control: string;
        };
        xl: {
            control: string;
            link: string;
        };
    };
}, {
    control: string;
    links: string;
    link: string;
    description: string;
}, import("tailwind-variants").TVReturnTypeLike<{
    size: {
        xs: {
            control: string;
            link: string;
            description: string;
        };
        sm: {
            control: string;
            link: string;
            description: string;
        };
        md: {};
        lg: {
            control: string;
        };
        xl: {
            control: string;
            link: string;
        };
    };
}, {
    control: string;
    links: string;
    link: string;
    description: string;
}>>>;
export type NavigationMenuVariants = VariantProps<typeof navigationMenu>;
export type NavigationMenuOrientation = NonNullable<NavigationMenuVariants["orientation"]>;
/** The steps of a NavigationMenu, relative to Density; `md` is the default. */
export declare const NAVIGATION_MENU_SIZES: readonly ["xs", "sm", "md", "lg", "xl"];
export type NavigationMenuSize = (typeof NAVIGATION_MENU_SIZES)[number];
