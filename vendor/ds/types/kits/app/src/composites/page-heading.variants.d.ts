import { type VariantProps } from "@reddb-io/design-system/base/recipes";
export declare const pageHeading: import("tailwind-variants").TVReturnType<{
    [key: string]: {
        [key: string]: import("tailwind-variants").ClassValue | {
            title?: import("tailwind-variants").ClassValue;
            root?: import("tailwind-variants").ClassValue;
            description?: import("tailwind-variants").ClassValue;
            actions?: import("tailwind-variants").ClassValue;
            context?: import("tailwind-variants").ClassValue;
            identity?: import("tailwind-variants").ClassValue;
        };
    };
} | {
    size: {
        xs: import("tailwind-variants").ClassValue | {
            title?: import("tailwind-variants").ClassValue;
            root?: import("tailwind-variants").ClassValue;
            description?: import("tailwind-variants").ClassValue;
            actions?: import("tailwind-variants").ClassValue;
            context?: import("tailwind-variants").ClassValue;
            identity?: import("tailwind-variants").ClassValue;
        };
        sm: import("tailwind-variants").ClassValue | {
            title?: import("tailwind-variants").ClassValue;
            root?: import("tailwind-variants").ClassValue;
            description?: import("tailwind-variants").ClassValue;
            actions?: import("tailwind-variants").ClassValue;
            context?: import("tailwind-variants").ClassValue;
            identity?: import("tailwind-variants").ClassValue;
        };
        md: import("tailwind-variants").ClassValue | {
            title?: import("tailwind-variants").ClassValue;
            root?: import("tailwind-variants").ClassValue;
            description?: import("tailwind-variants").ClassValue;
            actions?: import("tailwind-variants").ClassValue;
            context?: import("tailwind-variants").ClassValue;
            identity?: import("tailwind-variants").ClassValue;
        };
        lg: import("tailwind-variants").ClassValue | {
            title?: import("tailwind-variants").ClassValue;
            root?: import("tailwind-variants").ClassValue;
            description?: import("tailwind-variants").ClassValue;
            actions?: import("tailwind-variants").ClassValue;
            context?: import("tailwind-variants").ClassValue;
            identity?: import("tailwind-variants").ClassValue;
        };
        xl: import("tailwind-variants").ClassValue | {
            title?: import("tailwind-variants").ClassValue;
            root?: import("tailwind-variants").ClassValue;
            description?: import("tailwind-variants").ClassValue;
            actions?: import("tailwind-variants").ClassValue;
            context?: import("tailwind-variants").ClassValue;
            identity?: import("tailwind-variants").ClassValue;
        };
    };
}, {
    root: string;
    identity: string;
    context: string;
    title: string;
    description: string;
    actions: string;
}, undefined, {
    size: {
        xs: {
            root: string;
            context: string;
            title: string;
            description: string;
            actions: string;
        };
        sm: {
            root: string;
            context: string;
            title: string;
        };
        md: {};
        lg: {
            root: string;
            identity: string;
        };
        xl: {
            root: string;
            identity: string;
            title: string;
        };
    };
}, {
    root: string;
    identity: string;
    context: string;
    title: string;
    description: string;
    actions: string;
}, import("tailwind-variants").TVReturnType<{
    size: {
        xs: {
            root: string;
            context: string;
            title: string;
            description: string;
            actions: string;
        };
        sm: {
            root: string;
            context: string;
            title: string;
        };
        md: {};
        lg: {
            root: string;
            identity: string;
        };
        xl: {
            root: string;
            identity: string;
            title: string;
        };
    };
}, {
    root: string;
    identity: string;
    context: string;
    title: string;
    description: string;
    actions: string;
}, undefined, {
    size: {
        xs: {
            root: string;
            context: string;
            title: string;
            description: string;
            actions: string;
        };
        sm: {
            root: string;
            context: string;
            title: string;
        };
        md: {};
        lg: {
            root: string;
            identity: string;
        };
        xl: {
            root: string;
            identity: string;
            title: string;
        };
    };
}, {
    root: string;
    identity: string;
    context: string;
    title: string;
    description: string;
    actions: string;
}, import("tailwind-variants").TVReturnTypeLike<{
    size: {
        xs: {
            root: string;
            context: string;
            title: string;
            description: string;
            actions: string;
        };
        sm: {
            root: string;
            context: string;
            title: string;
        };
        md: {};
        lg: {
            root: string;
            identity: string;
        };
        xl: {
            root: string;
            identity: string;
            title: string;
        };
    };
}, {
    root: string;
    identity: string;
    context: string;
    title: string;
    description: string;
    actions: string;
}>>>;
/** The Heading role of the title at each size, as the Spec's `title`. */
export declare const PAGE_HEADING_ROLES: {
    readonly xs: "heading";
    readonly sm: "heading";
    readonly md: "title";
    readonly lg: "title";
    readonly xl: "display";
};
export type PageHeadingVariants = VariantProps<typeof pageHeading>;
