import { type VariantProps } from "./tv";
export interface ComboboxOption {
    /** Submitted value for the option. */
    value: string;
    /** Visible text and the text matched by typeahead filtering. */
    label: string;
    /** Supporting text included in local search. */
    description?: string;
    /** Search aliases, including abbreviations and internal codes. */
    keywords?: readonly string[];
    /** Removes only this option from interaction and selection. */
    disabled?: boolean;
}
export declare const combobox: import("tailwind-variants").TVReturnType<{
    size: {
        "3xs": {
            input: string;
            trigger: string;
            item: string;
        };
        "2xs": {
            input: string;
            trigger: string;
            item: string;
        };
        xs: {
            input: string;
            trigger: string;
            item: string;
        };
        sm: {
            input: string;
            trigger: string;
        };
        md: {
            input: string;
            trigger: string;
        };
        lg: {
            input: string;
            trigger: string;
            item: string;
            empty: string;
        };
        xl: {
            input: string;
            trigger: string;
            item: string;
            empty: string;
        };
        "2xl": {
            input: string;
            trigger: string;
            item: string;
            empty: string;
        };
    };
}, {
    root: string;
    control: string;
    input: string;
    trigger: string;
    content: string;
    item: string;
    indicator: string;
    empty: string;
}, undefined, {
    size: {
        "3xs": {
            content: string;
            item: string;
            empty: string;
        };
        "2xs": {
            content: string;
            item: string;
            empty: string;
        };
        xs: {
            content: string;
            item: string;
            empty: string;
        };
        sm: {
            content: string;
            item: string;
            empty: string;
        };
        md: {
            item: string;
            empty: string;
        };
        lg: {
            item: string;
            empty: string;
        };
        xl: {
            item: string;
            empty: string;
        };
        "2xl": {
            item: string;
            empty: string;
        };
    };
}, {
    content: string;
    item: string;
    description: string;
    empty: string;
}, import("tailwind-variants").TVReturnType<{
    size: {
        "3xs": {
            content: string;
            item: string;
            empty: string;
        };
        "2xs": {
            content: string;
            item: string;
            empty: string;
        };
        xs: {
            content: string;
            item: string;
            empty: string;
        };
        sm: {
            content: string;
            item: string;
            empty: string;
        };
        md: {
            item: string;
            empty: string;
        };
        lg: {
            item: string;
            empty: string;
        };
        xl: {
            item: string;
            empty: string;
        };
        "2xl": {
            item: string;
            empty: string;
        };
    };
}, {
    content: string;
    item: string;
    description: string;
    empty: string;
}, undefined, {
    size: {
        "3xs": {
            content: string;
            item: string;
            empty: string;
        };
        "2xs": {
            content: string;
            item: string;
            empty: string;
        };
        xs: {
            content: string;
            item: string;
            empty: string;
        };
        sm: {
            content: string;
            item: string;
            empty: string;
        };
        md: {
            item: string;
            empty: string;
        };
        lg: {
            item: string;
            empty: string;
        };
        xl: {
            item: string;
            empty: string;
        };
        "2xl": {
            item: string;
            empty: string;
        };
    };
}, {
    content: string;
    item: string;
    description: string;
    empty: string;
}, import("tailwind-variants").TVReturnTypeLike<{
    size: {
        "3xs": {
            content: string;
            item: string;
            empty: string;
        };
        "2xs": {
            content: string;
            item: string;
            empty: string;
        };
        xs: {
            content: string;
            item: string;
            empty: string;
        };
        sm: {
            content: string;
            item: string;
            empty: string;
        };
        md: {
            item: string;
            empty: string;
        };
        lg: {
            item: string;
            empty: string;
        };
        xl: {
            item: string;
            empty: string;
        };
        "2xl": {
            item: string;
            empty: string;
        };
    };
}, {
    content: string;
    item: string;
    description: string;
    empty: string;
}>>>;
export type ComboboxVariants = VariantProps<typeof combobox>;
export type ComboboxSize = NonNullable<ComboboxVariants["size"]>;
