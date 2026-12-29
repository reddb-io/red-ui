import { type VariantProps } from "./tv";
export declare const dialogSpec: import("tailwind-variants").TVReturnType<{
    [key: string]: {
        [key: string]: import("tailwind-variants").ClassValue | {
            title?: import("tailwind-variants").ClassValue;
            body?: import("tailwind-variants").ClassValue;
            root?: import("tailwind-variants").ClassValue;
            header?: import("tailwind-variants").ClassValue;
            description?: import("tailwind-variants").ClassValue;
            actions?: import("tailwind-variants").ClassValue;
        };
    };
} | {
    [x: string]: {
        [x: string]: import("tailwind-variants").ClassValue | {
            title?: import("tailwind-variants").ClassValue;
            body?: import("tailwind-variants").ClassValue;
            root?: import("tailwind-variants").ClassValue;
            header?: import("tailwind-variants").ClassValue;
            description?: import("tailwind-variants").ClassValue;
            actions?: import("tailwind-variants").ClassValue;
        };
    };
} | {}, {
    root: string;
    header: string;
    title: string;
    description: string;
    body: string;
    actions: string;
}, undefined, {
    [key: string]: {
        [key: string]: import("tailwind-variants").ClassValue | {
            title?: import("tailwind-variants").ClassValue;
            body?: import("tailwind-variants").ClassValue;
            root?: import("tailwind-variants").ClassValue;
            header?: import("tailwind-variants").ClassValue;
            description?: import("tailwind-variants").ClassValue;
            actions?: import("tailwind-variants").ClassValue;
        };
    };
} | {}, {
    root: string;
    header: string;
    title: string;
    description: string;
    body: string;
    actions: string;
}, import("tailwind-variants").TVReturnTypeLike<unknown, {
    root: string;
    header: string;
    title: string;
    description: string;
    body: string;
    actions: string;
}>>;
export type DialogSpecVariants = VariantProps<typeof dialogSpec>;
