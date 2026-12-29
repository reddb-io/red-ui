import { type VariantProps } from "./tv";
export declare const fieldSpec: import("tailwind-variants").TVReturnType<{
    layout: {
        stacked: {
            root: string;
        };
        inline: {
            root: string;
        };
    };
    size: {
        xs: {
            label: string;
            help: string;
            error: string;
        };
        sm: {
            help: string;
            error: string;
        };
        md: {};
        lg: {
            root: string;
            label: string;
        };
        xl: {
            root: string;
            label: string;
            help: string;
            error: string;
        };
    };
}, {
    root: string;
    label: string;
    help: string;
    error: string;
}, undefined, {
    layout: {
        stacked: {
            root: string;
        };
        inline: {
            root: string;
        };
    };
    size: {
        xs: {
            label: string;
            help: string;
            error: string;
        };
        sm: {
            help: string;
            error: string;
        };
        md: {};
        lg: {
            root: string;
            label: string;
        };
        xl: {
            root: string;
            label: string;
            help: string;
            error: string;
        };
    };
}, {
    root: string;
    label: string;
    help: string;
    error: string;
}, import("tailwind-variants").TVReturnTypeLike<{
    layout: {
        stacked: {
            root: string;
        };
        inline: {
            root: string;
        };
    };
    size: {
        xs: {
            label: string;
            help: string;
            error: string;
        };
        sm: {
            help: string;
            error: string;
        };
        md: {};
        lg: {
            root: string;
            label: string;
        };
        xl: {
            root: string;
            label: string;
            help: string;
            error: string;
        };
    };
}, {
    root: string;
    label: string;
    help: string;
    error: string;
}>>;
export type FieldSpecVariants = VariantProps<typeof fieldSpec>;
export declare const FIELD_SPEC_LAYOUT_OPTIONS: readonly ["stacked", "inline"];
export declare const FIELD_SPEC_SIZE_OPTIONS: readonly ["xs", "sm", "md", "lg", "xl"];
