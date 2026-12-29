import { type VariantProps } from "./tv";
export interface AccordionItem {
    value: string;
    label: string;
    disabled?: boolean;
}
export declare const accordion: import("tailwind-variants").TVReturnType<{
    size: {
        xs: {};
        sm: {};
        md: {};
        lg: {};
        xl: {
            trigger: string;
        };
    };
}, {
    root: string;
    item: string;
    header: string;
    trigger: string;
    label: string;
    indicator: string;
    content: string;
}, undefined, {
    size: {
        xs: {
            trigger: string;
            content: string;
        };
        sm: {
            trigger: string;
            content: string;
        };
        md: {};
        lg: {
            trigger: string;
        };
        xl: {
            trigger: string;
            content: string;
        };
    };
}, {
    root: string;
    item: string;
    trigger: string;
    content: string;
}, import("tailwind-variants").TVReturnType<{
    size: {
        xs: {
            trigger: string;
            content: string;
        };
        sm: {
            trigger: string;
            content: string;
        };
        md: {};
        lg: {
            trigger: string;
        };
        xl: {
            trigger: string;
            content: string;
        };
    };
}, {
    root: string;
    item: string;
    trigger: string;
    content: string;
}, undefined, {
    size: {
        xs: {
            trigger: string;
            content: string;
        };
        sm: {
            trigger: string;
            content: string;
        };
        md: {};
        lg: {
            trigger: string;
        };
        xl: {
            trigger: string;
            content: string;
        };
    };
}, {
    root: string;
    item: string;
    trigger: string;
    content: string;
}, import("tailwind-variants").TVReturnTypeLike<{
    size: {
        xs: {
            trigger: string;
            content: string;
        };
        sm: {
            trigger: string;
            content: string;
        };
        md: {};
        lg: {
            trigger: string;
        };
        xl: {
            trigger: string;
            content: string;
        };
    };
}, {
    root: string;
    item: string;
    trigger: string;
    content: string;
}>>>;
export type AccordionVariants = VariantProps<typeof accordion>;
