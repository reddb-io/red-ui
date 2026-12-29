import { type VariantProps } from "./tv";
export declare const descriptionList: import("tailwind-variants").TVReturnType<{
    gap: {
        sm: {};
        md: {};
        lg: {};
    };
    dividers: {
        true: {
            root: string;
            item: string;
        };
        false: {};
    };
}, {
    root: string;
    item: string;
    term: string;
    detail: string;
}, undefined, {
    size: {
        xs: {
            item: string;
            term: string;
            detail: string;
        };
        sm: {
            item: string;
        };
        md: {};
        lg: {
            item: string;
        };
        xl: {
            item: string;
            term: string;
        };
    };
}, {
    root: string;
    item: string;
    term: string;
    detail: string;
}, import("tailwind-variants").TVReturnType<{
    size: {
        xs: {
            item: string;
            term: string;
            detail: string;
        };
        sm: {
            item: string;
        };
        md: {};
        lg: {
            item: string;
        };
        xl: {
            item: string;
            term: string;
        };
    };
}, {
    root: string;
    item: string;
    term: string;
    detail: string;
}, undefined, {
    size: {
        xs: {
            item: string;
            term: string;
            detail: string;
        };
        sm: {
            item: string;
        };
        md: {};
        lg: {
            item: string;
        };
        xl: {
            item: string;
            term: string;
        };
    };
}, {
    root: string;
    item: string;
    term: string;
    detail: string;
}, import("tailwind-variants").TVReturnTypeLike<{
    size: {
        xs: {
            item: string;
            term: string;
            detail: string;
        };
        sm: {
            item: string;
        };
        md: {};
        lg: {
            item: string;
        };
        xl: {
            item: string;
            term: string;
        };
    };
}, {
    root: string;
    item: string;
    term: string;
    detail: string;
}>>>;
export type DescriptionListVariants = VariantProps<typeof descriptionList>;
export type DescriptionListGap = NonNullable<DescriptionListVariants["gap"]>;
export declare const DESCRIPTION_LIST_GAPS: readonly DescriptionListGap[];
/** Every DescriptionList size, smallest first. */
export declare const DESCRIPTION_LIST_SIZES: readonly ["xs", "sm", "md", "lg", "xl"];
export type DescriptionListSize = (typeof DESCRIPTION_LIST_SIZES)[number];
