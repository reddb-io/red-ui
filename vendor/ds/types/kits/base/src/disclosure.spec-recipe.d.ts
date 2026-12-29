import { type VariantProps } from "./tv";
export declare const disclosureSpec: import("tailwind-variants").TVReturnType<{
    size: {
        xs: {
            trigger: string;
            content: string;
        };
        sm: {
            trigger: string;
            content: string;
        };
        md: {
            trigger: string;
        };
        lg: {
            trigger: string;
        };
        xl: {
            trigger: string;
            content: string;
        };
    };
    variant: {
        framed: {
            root: string;
        };
        flush: {
            root: string;
            trigger: string;
            content: string;
        };
    };
}, {
    root: string;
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
        md: {
            trigger: string;
        };
        lg: {
            trigger: string;
        };
        xl: {
            trigger: string;
            content: string;
        };
    };
    variant: {
        framed: {
            root: string;
        };
        flush: {
            root: string;
            trigger: string;
            content: string;
        };
    };
}, {
    root: string;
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
        md: {
            trigger: string;
        };
        lg: {
            trigger: string;
        };
        xl: {
            trigger: string;
            content: string;
        };
    };
    variant: {
        framed: {
            root: string;
        };
        flush: {
            root: string;
            trigger: string;
            content: string;
        };
    };
}, {
    root: string;
    trigger: string;
    content: string;
}>>;
export type DisclosureSpecVariants = VariantProps<typeof disclosureSpec>;
export declare const DISCLOSURE_SPEC_SIZE_OPTIONS: readonly ["xs", "sm", "md", "lg", "xl"];
export declare const DISCLOSURE_SPEC_VARIANT_OPTIONS: readonly ["framed", "flush"];
