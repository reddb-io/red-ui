import { EMPTY_STATE_SPEC_SIZE_OPTIONS } from "./empty-state.spec-recipe";
import { type VariantProps } from "./tv";
export declare const emptyState: import("tailwind-variants").TVReturnType<{
    [key: string]: {
        [key: string]: import("tailwind-variants").ClassValue | {
            title?: import("tailwind-variants").ClassValue;
            root?: import("tailwind-variants").ClassValue;
            description?: import("tailwind-variants").ClassValue;
            actions?: import("tailwind-variants").ClassValue;
            media?: import("tailwind-variants").ClassValue;
            hint?: import("tailwind-variants").ClassValue;
        };
    };
} | {
    size: {
        xs: import("tailwind-variants").ClassValue | {
            title?: import("tailwind-variants").ClassValue;
            root?: import("tailwind-variants").ClassValue;
            description?: import("tailwind-variants").ClassValue;
            actions?: import("tailwind-variants").ClassValue;
            media?: import("tailwind-variants").ClassValue;
            hint?: import("tailwind-variants").ClassValue;
        };
        sm: import("tailwind-variants").ClassValue | {
            title?: import("tailwind-variants").ClassValue;
            root?: import("tailwind-variants").ClassValue;
            description?: import("tailwind-variants").ClassValue;
            actions?: import("tailwind-variants").ClassValue;
            media?: import("tailwind-variants").ClassValue;
            hint?: import("tailwind-variants").ClassValue;
        };
        md: import("tailwind-variants").ClassValue | {
            title?: import("tailwind-variants").ClassValue;
            root?: import("tailwind-variants").ClassValue;
            description?: import("tailwind-variants").ClassValue;
            actions?: import("tailwind-variants").ClassValue;
            media?: import("tailwind-variants").ClassValue;
            hint?: import("tailwind-variants").ClassValue;
        };
        lg: import("tailwind-variants").ClassValue | {
            title?: import("tailwind-variants").ClassValue;
            root?: import("tailwind-variants").ClassValue;
            description?: import("tailwind-variants").ClassValue;
            actions?: import("tailwind-variants").ClassValue;
            media?: import("tailwind-variants").ClassValue;
            hint?: import("tailwind-variants").ClassValue;
        };
        xl: import("tailwind-variants").ClassValue | {
            title?: import("tailwind-variants").ClassValue;
            root?: import("tailwind-variants").ClassValue;
            description?: import("tailwind-variants").ClassValue;
            actions?: import("tailwind-variants").ClassValue;
            media?: import("tailwind-variants").ClassValue;
            hint?: import("tailwind-variants").ClassValue;
        };
    };
    bordered: {
        true: import("tailwind-variants").ClassValue | {
            title?: import("tailwind-variants").ClassValue;
            root?: import("tailwind-variants").ClassValue;
            description?: import("tailwind-variants").ClassValue;
            actions?: import("tailwind-variants").ClassValue;
            media?: import("tailwind-variants").ClassValue;
            hint?: import("tailwind-variants").ClassValue;
        };
        false: import("tailwind-variants").ClassValue | {
            title?: import("tailwind-variants").ClassValue;
            root?: import("tailwind-variants").ClassValue;
            description?: import("tailwind-variants").ClassValue;
            actions?: import("tailwind-variants").ClassValue;
            media?: import("tailwind-variants").ClassValue;
            hint?: import("tailwind-variants").ClassValue;
        };
    };
}, {
    root: string;
    media: string;
    title: string;
    description: string;
    hint: string;
    actions: string;
}, undefined, {
    size: {
        xs: {
            root: string;
            title: string;
            description: string;
        };
        sm: {
            root: string;
            title: string;
            description: string;
        };
        md: {
            root: string;
            title: string;
            description: string;
        };
        lg: {
            root: string;
            title: string;
            description: string;
        };
        xl: {
            root: string;
            title: string;
            description: string;
        };
    };
    bordered: {
        true: {
            root: string;
        };
        false: {
            root: string;
        };
    };
}, {
    root: string;
    media: string;
    title: string;
    description: string;
    hint: string;
    actions: string;
}, import("tailwind-variants").TVReturnType<{
    size: {
        xs: {
            root: string;
            title: string;
            description: string;
        };
        sm: {
            root: string;
            title: string;
            description: string;
        };
        md: {
            root: string;
            title: string;
            description: string;
        };
        lg: {
            root: string;
            title: string;
            description: string;
        };
        xl: {
            root: string;
            title: string;
            description: string;
        };
    };
    bordered: {
        true: {
            root: string;
        };
        false: {
            root: string;
        };
    };
}, {
    root: string;
    media: string;
    title: string;
    description: string;
    hint: string;
    actions: string;
}, undefined, {
    size: {
        xs: {
            root: string;
            title: string;
            description: string;
        };
        sm: {
            root: string;
            title: string;
            description: string;
        };
        md: {
            root: string;
            title: string;
            description: string;
        };
        lg: {
            root: string;
            title: string;
            description: string;
        };
        xl: {
            root: string;
            title: string;
            description: string;
        };
    };
    bordered: {
        true: {
            root: string;
        };
        false: {
            root: string;
        };
    };
}, {
    root: string;
    media: string;
    title: string;
    description: string;
    hint: string;
    actions: string;
}, import("tailwind-variants").TVReturnTypeLike<{
    size: {
        xs: {
            root: string;
            title: string;
            description: string;
        };
        sm: {
            root: string;
            title: string;
            description: string;
        };
        md: {
            root: string;
            title: string;
            description: string;
        };
        lg: {
            root: string;
            title: string;
            description: string;
        };
        xl: {
            root: string;
            title: string;
            description: string;
        };
    };
    bordered: {
        true: {
            root: string;
        };
        false: {
            root: string;
        };
    };
}, {
    root: string;
    media: string;
    title: string;
    description: string;
    hint: string;
    actions: string;
}>>>;
export type EmptyStateVariants = VariantProps<typeof emptyState>;
export type EmptyStateSize = (typeof EMPTY_STATE_SPEC_SIZE_OPTIONS)[number];
export declare const EMPTY_STATE_SIZES: readonly EmptyStateSize[];
