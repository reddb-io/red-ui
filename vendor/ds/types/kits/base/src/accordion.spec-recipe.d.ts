import { type VariantProps } from "./tv";
export declare const accordionSpec: import("tailwind-variants").TVReturnType<{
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
}>>;
export type AccordionSpecVariants = VariantProps<typeof accordionSpec>;
export declare const ACCORDION_SPEC_SIZE_OPTIONS: readonly ["xs", "sm", "md", "lg", "xl"];
