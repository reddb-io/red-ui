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
    [x: string]: {
        [x: string]: import("tailwind-variants").ClassValue | {
            title?: import("tailwind-variants").ClassValue;
            root?: import("tailwind-variants").ClassValue;
            description?: import("tailwind-variants").ClassValue;
            actions?: import("tailwind-variants").ClassValue;
            context?: import("tailwind-variants").ClassValue;
            identity?: import("tailwind-variants").ClassValue;
        };
    };
} | {}, {
    root: string;
    identity: string;
    context: string;
    title: string;
    description: string;
    actions: string;
}, undefined, {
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
} | {}, {
    root: string;
    identity: string;
    context: string;
    title: string;
    description: string;
    actions: string;
}, import("tailwind-variants").TVReturnTypeLike<unknown, {
    root: string;
    identity: string;
    context: string;
    title: string;
    description: string;
    actions: string;
}>>;
export type PageHeadingVariants = VariantProps<typeof pageHeading>;
