import { type VariantProps } from "./tv";
export declare const navbar: import("tailwind-variants").TVReturnType<{
    align: {
        readonly start: {
            readonly brand: "shrink-0 empty:hidden";
            readonly links: "grow justify-start";
            readonly actions: "ms-auto shrink-0 justify-end empty:hidden";
        };
        readonly center: {
            readonly brand: "min-w-max grow basis-0 justify-start";
            readonly links: "min-w-0 justify-center";
            readonly actions: "min-w-max grow basis-0 justify-end";
        };
    };
    collapse: {
        readonly responsive: {
            readonly rail: "hidden @3xl/navbar:flex";
            readonly compact: "flex @3xl/navbar:hidden";
            readonly panel: "@3xl/navbar:hidden";
        };
        readonly expanded: {
            readonly rail: "flex";
            readonly compact: "hidden";
            readonly panel: "hidden";
        };
        readonly collapsed: {
            readonly rail: "hidden";
            readonly compact: "flex";
            readonly panel: "";
        };
    };
    open: {
        readonly true: {
            readonly panel: "flex";
        };
        readonly false: {
            readonly panel: "hidden";
        };
    };
    leading: {
        true: {};
    };
}, {
    root: string;
    rail: string;
    compact: string;
    brand: string;
    logo: string;
    leading: string;
    links: string;
    item: string;
    actions: string;
    link: string;
    panelLink: string;
    toggle: string;
    panel: string;
    panelLinks: string;
}, undefined, {
    size: {
        xs: {
            rail: string;
            compact: string;
            brand: string;
            product: string;
            link: string;
            actions: string;
            panel: string;
            panelLink: string;
        };
        sm: {
            rail: string;
            compact: string;
            brand: string;
            product: string;
            link: string;
            actions: string;
            panel: string;
            panelLink: string;
        };
        md: {
            rail: string;
            compact: string;
            brand: string;
            product: string;
            link: string;
            actions: string;
            panel: string;
            panelLink: string;
        };
        lg: {
            rail: string;
            compact: string;
            brand: string;
            product: string;
            link: string;
            actions: string;
            panel: string;
            panelLink: string;
        };
        xl: {
            rail: string;
            compact: string;
            brand: string;
            product: string;
            link: string;
            actions: string;
            panel: string;
            panelLink: string;
        };
    };
}, {
    root: string;
    rail: string;
    compact: string;
    brand: string;
    product: string;
    links: string;
    link: string;
    actions: string;
    panel: string;
    panelLinks: string;
    panelLink: string;
}, import("tailwind-variants").TVReturnType<{
    size: {
        xs: {
            rail: string;
            compact: string;
            brand: string;
            product: string;
            link: string;
            actions: string;
            panel: string;
            panelLink: string;
        };
        sm: {
            rail: string;
            compact: string;
            brand: string;
            product: string;
            link: string;
            actions: string;
            panel: string;
            panelLink: string;
        };
        md: {
            rail: string;
            compact: string;
            brand: string;
            product: string;
            link: string;
            actions: string;
            panel: string;
            panelLink: string;
        };
        lg: {
            rail: string;
            compact: string;
            brand: string;
            product: string;
            link: string;
            actions: string;
            panel: string;
            panelLink: string;
        };
        xl: {
            rail: string;
            compact: string;
            brand: string;
            product: string;
            link: string;
            actions: string;
            panel: string;
            panelLink: string;
        };
    };
}, {
    root: string;
    rail: string;
    compact: string;
    brand: string;
    product: string;
    links: string;
    link: string;
    actions: string;
    panel: string;
    panelLinks: string;
    panelLink: string;
}, undefined, {
    size: {
        xs: {
            rail: string;
            compact: string;
            brand: string;
            product: string;
            link: string;
            actions: string;
            panel: string;
            panelLink: string;
        };
        sm: {
            rail: string;
            compact: string;
            brand: string;
            product: string;
            link: string;
            actions: string;
            panel: string;
            panelLink: string;
        };
        md: {
            rail: string;
            compact: string;
            brand: string;
            product: string;
            link: string;
            actions: string;
            panel: string;
            panelLink: string;
        };
        lg: {
            rail: string;
            compact: string;
            brand: string;
            product: string;
            link: string;
            actions: string;
            panel: string;
            panelLink: string;
        };
        xl: {
            rail: string;
            compact: string;
            brand: string;
            product: string;
            link: string;
            actions: string;
            panel: string;
            panelLink: string;
        };
    };
}, {
    root: string;
    rail: string;
    compact: string;
    brand: string;
    product: string;
    links: string;
    link: string;
    actions: string;
    panel: string;
    panelLinks: string;
    panelLink: string;
}, import("tailwind-variants").TVReturnTypeLike<{
    size: {
        xs: {
            rail: string;
            compact: string;
            brand: string;
            product: string;
            link: string;
            actions: string;
            panel: string;
            panelLink: string;
        };
        sm: {
            rail: string;
            compact: string;
            brand: string;
            product: string;
            link: string;
            actions: string;
            panel: string;
            panelLink: string;
        };
        md: {
            rail: string;
            compact: string;
            brand: string;
            product: string;
            link: string;
            actions: string;
            panel: string;
            panelLink: string;
        };
        lg: {
            rail: string;
            compact: string;
            brand: string;
            product: string;
            link: string;
            actions: string;
            panel: string;
            panelLink: string;
        };
        xl: {
            rail: string;
            compact: string;
            brand: string;
            product: string;
            link: string;
            actions: string;
            panel: string;
            panelLink: string;
        };
    };
}, {
    root: string;
    rail: string;
    compact: string;
    brand: string;
    product: string;
    links: string;
    link: string;
    actions: string;
    panel: string;
    panelLinks: string;
    panelLink: string;
}>>>;
export type NavbarVariants = VariantProps<typeof navbar>;
