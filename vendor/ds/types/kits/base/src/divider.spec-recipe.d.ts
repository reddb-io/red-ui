import { type VariantProps } from "./tv";
export declare const dividerSpec: import("tailwind-variants").TVReturnType<{
    orientation: {
        horizontal: {
            root: string;
        };
        vertical: {
            root: string;
        };
    };
    labelled: {
        false: {
            root: string;
        };
        true: {
            root: string;
        };
    };
    size: {
        xs: {
            root: string;
        };
        sm: {
            root: string;
        };
        md: {
            root: string;
        };
        lg: {
            root: string;
            label: string;
        };
        xl: {
            root: string;
            label: string;
        };
    };
}, {
    root: string;
    rule: string;
    label: string;
}, undefined, {
    orientation: {
        horizontal: {
            root: string;
        };
        vertical: {
            root: string;
        };
    };
    labelled: {
        false: {
            root: string;
        };
        true: {
            root: string;
        };
    };
    size: {
        xs: {
            root: string;
        };
        sm: {
            root: string;
        };
        md: {
            root: string;
        };
        lg: {
            root: string;
            label: string;
        };
        xl: {
            root: string;
            label: string;
        };
    };
}, {
    root: string;
    rule: string;
    label: string;
}, import("tailwind-variants").TVReturnTypeLike<{
    orientation: {
        horizontal: {
            root: string;
        };
        vertical: {
            root: string;
        };
    };
    labelled: {
        false: {
            root: string;
        };
        true: {
            root: string;
        };
    };
    size: {
        xs: {
            root: string;
        };
        sm: {
            root: string;
        };
        md: {
            root: string;
        };
        lg: {
            root: string;
            label: string;
        };
        xl: {
            root: string;
            label: string;
        };
    };
}, {
    root: string;
    rule: string;
    label: string;
}>>;
export type DividerSpecVariants = VariantProps<typeof dividerSpec>;
export declare const DIVIDER_SPEC_ORIENTATION_OPTIONS: readonly ["horizontal", "vertical"];
export declare const DIVIDER_SPEC_SIZE_OPTIONS: readonly ["xs", "sm", "md", "lg", "xl"];
