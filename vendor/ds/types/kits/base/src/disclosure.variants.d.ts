import { type VariantProps } from "./tv";
export declare const disclosure: import("tailwind-variants").TVReturnType<{
    size: {
        xs: {};
        sm: {};
        md: {};
        lg: {};
        xl: {};
    };
    variant: {
        framed: {};
        flush: {
            trigger: string;
            content: string;
        };
    };
}, {
    root: string;
    trigger: string;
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
}>>>;
export type DisclosureVariants = VariantProps<typeof disclosure>;
export type DisclosureVariant = NonNullable<DisclosureVariants["variant"]>;
export declare const DISCLOSURE_VARIANTS: readonly ["framed", "flush"];
