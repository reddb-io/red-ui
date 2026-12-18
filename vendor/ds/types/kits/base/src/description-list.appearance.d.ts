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
}, import("tailwind-variants").TVReturnTypeLike<{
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
}>>;
export type DescriptionListVariants = VariantProps<typeof descriptionList>;
export type DescriptionListGap = NonNullable<DescriptionListVariants["gap"]>;
export declare const DESCRIPTION_LIST_GAPS: readonly DescriptionListGap[];
