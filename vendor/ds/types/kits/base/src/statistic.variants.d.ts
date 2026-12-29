import { type VariantProps } from "./tv";
export declare const statistic: import("tailwind-variants").TVReturnType<{
    [key: string]: {
        [key: string]: import("tailwind-variants").ClassValue | {
            label?: import("tailwind-variants").ClassValue;
            root?: import("tailwind-variants").ClassValue;
        };
    };
} | {
    size: {
        xs: import("tailwind-variants").ClassValue | {
            label?: import("tailwind-variants").ClassValue;
            root?: import("tailwind-variants").ClassValue;
        };
        sm: import("tailwind-variants").ClassValue | {
            label?: import("tailwind-variants").ClassValue;
            root?: import("tailwind-variants").ClassValue;
        };
        md: import("tailwind-variants").ClassValue | {
            label?: import("tailwind-variants").ClassValue;
            root?: import("tailwind-variants").ClassValue;
        };
        lg: import("tailwind-variants").ClassValue | {
            label?: import("tailwind-variants").ClassValue;
            root?: import("tailwind-variants").ClassValue;
        };
        xl: import("tailwind-variants").ClassValue | {
            label?: import("tailwind-variants").ClassValue;
            root?: import("tailwind-variants").ClassValue;
        };
    };
}, {
    root: string;
    label: string;
}, undefined, {
    size: {
        xs: {
            label: string;
            value: string;
            description: string;
        };
        sm: {
            label: string;
            description: string;
        };
        md: {};
        lg: {
            label: string;
            detail: string;
        };
        xl: {
            label: string;
            detail: string;
            value: string;
        };
    };
}, {
    root: string;
    label: string;
    detail: string;
    value: string;
    description: string;
}, import("tailwind-variants").TVReturnType<{
    size: {
        xs: {
            label: string;
            value: string;
            description: string;
        };
        sm: {
            label: string;
            description: string;
        };
        md: {};
        lg: {
            label: string;
            detail: string;
        };
        xl: {
            label: string;
            detail: string;
            value: string;
        };
    };
}, {
    root: string;
    label: string;
    detail: string;
    value: string;
    description: string;
}, undefined, {
    size: {
        xs: {
            label: string;
            value: string;
            description: string;
        };
        sm: {
            label: string;
            description: string;
        };
        md: {};
        lg: {
            label: string;
            detail: string;
        };
        xl: {
            label: string;
            detail: string;
            value: string;
        };
    };
}, {
    root: string;
    label: string;
    detail: string;
    value: string;
    description: string;
}, import("tailwind-variants").TVReturnTypeLike<{
    size: {
        xs: {
            label: string;
            value: string;
            description: string;
        };
        sm: {
            label: string;
            description: string;
        };
        md: {};
        lg: {
            label: string;
            detail: string;
        };
        xl: {
            label: string;
            detail: string;
            value: string;
        };
    };
}, {
    root: string;
    label: string;
    detail: string;
    value: string;
    description: string;
}>>>;
export type StatisticVariants = VariantProps<typeof statistic>;
