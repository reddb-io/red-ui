import { type VariantProps } from "./tv";
export declare const countdown: import("tailwind-variants").TVReturnType<{
    [key: string]: {
        [key: string]: import("tailwind-variants").ClassValue | {
            root?: import("tailwind-variants").ClassValue;
        };
    };
} | {
    size: {
        xs: import("tailwind-variants").ClassValue | {
            root?: import("tailwind-variants").ClassValue;
        };
        sm: import("tailwind-variants").ClassValue | {
            root?: import("tailwind-variants").ClassValue;
        };
        md: import("tailwind-variants").ClassValue | {
            root?: import("tailwind-variants").ClassValue;
        };
        lg: import("tailwind-variants").ClassValue | {
            root?: import("tailwind-variants").ClassValue;
        };
        xl: import("tailwind-variants").ClassValue | {
            root?: import("tailwind-variants").ClassValue;
        };
    };
}, {
    root: string;
}, undefined, {
    size: {
        xs: {
            label: string;
            value: string;
        };
        sm: {
            label: string;
            value: string;
        };
        md: {};
        lg: {
            root: string;
        };
        xl: {
            root: string;
            value: string;
        };
    };
}, {
    root: string;
    label: string;
    value: string;
}, import("tailwind-variants").TVReturnType<{
    size: {
        xs: {
            label: string;
            value: string;
        };
        sm: {
            label: string;
            value: string;
        };
        md: {};
        lg: {
            root: string;
        };
        xl: {
            root: string;
            value: string;
        };
    };
}, {
    root: string;
    label: string;
    value: string;
}, undefined, {
    size: {
        xs: {
            label: string;
            value: string;
        };
        sm: {
            label: string;
            value: string;
        };
        md: {};
        lg: {
            root: string;
        };
        xl: {
            root: string;
            value: string;
        };
    };
}, {
    root: string;
    label: string;
    value: string;
}, import("tailwind-variants").TVReturnTypeLike<{
    size: {
        xs: {
            label: string;
            value: string;
        };
        sm: {
            label: string;
            value: string;
        };
        md: {};
        lg: {
            root: string;
        };
        xl: {
            root: string;
            value: string;
        };
    };
}, {
    root: string;
    label: string;
    value: string;
}>>>;
export type CountdownVariants = VariantProps<typeof countdown>;
