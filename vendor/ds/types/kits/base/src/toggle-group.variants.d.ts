import { type VariantProps } from "./tv";
export interface ToggleGroupOption {
    value: string;
    label: string;
    disabled?: boolean;
}
export declare const toggleGroup: import("tailwind-variants").TVReturnType<{
    size: {
        "3xs": {
            option: string;
        };
        "2xs": {
            option: string;
        };
        xs: {
            option: string;
        };
        sm: {
            option: string;
        };
        md: {
            option: string;
        };
        lg: {
            option: string;
        };
        xl: {
            option: string;
        };
        "2xl": {
            option: string;
        };
    };
    variant: {
        outline: {};
        filled: {
            option: string;
        };
    };
    invalid: {
        true: {
            list: string;
        };
    };
    overflow: {
        scroll: {
            list: string;
        };
        wrap: {
            list: string;
            option: string;
        };
    };
}, {
    root: string;
    list: string;
    option: string;
}, undefined, {
    size: {
        "3xs": {
            list: string;
            option: string;
        };
        "2xs": {
            list: string;
            option: string;
        };
        xs: {
            list: string;
            option: string;
        };
        sm: {
            list: string;
            option: string;
        };
        md: {
            list: string;
            option: string;
        };
        lg: {
            list: string;
            option: string;
        };
        xl: {
            list: string;
            option: string;
        };
        "2xl": {
            list: string;
            option: string;
        };
    };
    variant: {
        outline: {
            list: string;
        };
        filled: {
            list: string;
        };
    };
}, {
    root: string;
    list: string;
    option: string;
}, import("tailwind-variants").TVReturnType<{
    size: {
        "3xs": {
            list: string;
            option: string;
        };
        "2xs": {
            list: string;
            option: string;
        };
        xs: {
            list: string;
            option: string;
        };
        sm: {
            list: string;
            option: string;
        };
        md: {
            list: string;
            option: string;
        };
        lg: {
            list: string;
            option: string;
        };
        xl: {
            list: string;
            option: string;
        };
        "2xl": {
            list: string;
            option: string;
        };
    };
    variant: {
        outline: {
            list: string;
        };
        filled: {
            list: string;
        };
    };
}, {
    root: string;
    list: string;
    option: string;
}, undefined, {
    size: {
        "3xs": {
            list: string;
            option: string;
        };
        "2xs": {
            list: string;
            option: string;
        };
        xs: {
            list: string;
            option: string;
        };
        sm: {
            list: string;
            option: string;
        };
        md: {
            list: string;
            option: string;
        };
        lg: {
            list: string;
            option: string;
        };
        xl: {
            list: string;
            option: string;
        };
        "2xl": {
            list: string;
            option: string;
        };
    };
    variant: {
        outline: {
            list: string;
        };
        filled: {
            list: string;
        };
    };
}, {
    root: string;
    list: string;
    option: string;
}, import("tailwind-variants").TVReturnTypeLike<{
    size: {
        "3xs": {
            list: string;
            option: string;
        };
        "2xs": {
            list: string;
            option: string;
        };
        xs: {
            list: string;
            option: string;
        };
        sm: {
            list: string;
            option: string;
        };
        md: {
            list: string;
            option: string;
        };
        lg: {
            list: string;
            option: string;
        };
        xl: {
            list: string;
            option: string;
        };
        "2xl": {
            list: string;
            option: string;
        };
    };
    variant: {
        outline: {
            list: string;
        };
        filled: {
            list: string;
        };
    };
}, {
    root: string;
    list: string;
    option: string;
}>>>;
export declare const TOGGLE_GROUP_OVERFLOWS: readonly ["scroll", "wrap"];
export type ToggleGroupOverflow = (typeof TOGGLE_GROUP_OVERFLOWS)[number];
export type ToggleGroupVariants = VariantProps<typeof toggleGroup>;
/** A ToggleGroup's height step: Button's and the fields' `sm | md | lg`. */
export type ToggleGroupSize = NonNullable<ToggleGroupVariants["size"]>;
export declare const TOGGLE_GROUP_SIZES: readonly ["3xs", "2xs", "xs", "sm", "md", "lg", "xl", "2xl"];
/** A ToggleGroup's emphasis: `outline` (default) or the quiet `filled`. */
export type ToggleGroupVariant = NonNullable<ToggleGroupVariants["variant"]>;
export declare const TOGGLE_GROUP_VARIANTS: readonly ["outline", "filled"];
