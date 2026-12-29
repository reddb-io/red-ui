import { type VariantProps } from "./tv";
export interface RadioGroupOption {
    /** Native submitted value for this choice. */
    value: string;
    /** Caller-owned visible label. */
    label: string;
    /** Supporting text, including the reason an unavailable choice cannot be selected. */
    description?: string;
    /** Removes only this option from interaction and submission. */
    disabled?: boolean;
}
export declare const radioGroup: import("tailwind-variants").TVReturnType<{
    size: {
        xs: {
            choice: string;
        };
        sm: {
            choice: string;
        };
        md: {
            choice: string;
        };
        lg: {
            choice: string;
        };
        xl: {
            choice: string;
        };
    };
    variant: {
        list: {};
        cards: {
            root: string;
            list: string;
            option: string;
        };
    };
}, {
    root: string;
    option: string;
    choice: string;
    list: string;
    control: string;
    box: string;
    dot: string;
}, undefined, {
    variant: {
        list: {};
        cards: {
            option: string;
            label: string;
        };
    };
    size: {
        xs: {
            root: string;
            option: string;
            choice: string;
            box: string;
        };
        sm: {
            choice: string;
            box: string;
        };
        md: {
            option: string;
            choice: string;
            box: string;
            description: string;
        };
        lg: {
            root: string;
            list: string;
            option: string;
            choice: string;
            box: string;
            description: string;
        };
        xl: {
            root: string;
            list: string;
            option: string;
            choice: string;
            box: string;
            description: string;
        };
    };
}, {
    root: string;
    list: string;
    option: string;
    choice: string;
    box: string;
    content: string;
    label: string;
    description: string;
}, import("tailwind-variants").TVReturnType<{
    variant: {
        list: {};
        cards: {
            option: string;
            label: string;
        };
    };
    size: {
        xs: {
            root: string;
            option: string;
            choice: string;
            box: string;
        };
        sm: {
            choice: string;
            box: string;
        };
        md: {
            option: string;
            choice: string;
            box: string;
            description: string;
        };
        lg: {
            root: string;
            list: string;
            option: string;
            choice: string;
            box: string;
            description: string;
        };
        xl: {
            root: string;
            list: string;
            option: string;
            choice: string;
            box: string;
            description: string;
        };
    };
}, {
    root: string;
    list: string;
    option: string;
    choice: string;
    box: string;
    content: string;
    label: string;
    description: string;
}, undefined, {
    variant: {
        list: {};
        cards: {
            option: string;
            label: string;
        };
    };
    size: {
        xs: {
            root: string;
            option: string;
            choice: string;
            box: string;
        };
        sm: {
            choice: string;
            box: string;
        };
        md: {
            option: string;
            choice: string;
            box: string;
            description: string;
        };
        lg: {
            root: string;
            list: string;
            option: string;
            choice: string;
            box: string;
            description: string;
        };
        xl: {
            root: string;
            list: string;
            option: string;
            choice: string;
            box: string;
            description: string;
        };
    };
}, {
    root: string;
    list: string;
    option: string;
    choice: string;
    box: string;
    content: string;
    label: string;
    description: string;
}, import("tailwind-variants").TVReturnTypeLike<{
    variant: {
        list: {};
        cards: {
            option: string;
            label: string;
        };
    };
    size: {
        xs: {
            root: string;
            option: string;
            choice: string;
            box: string;
        };
        sm: {
            choice: string;
            box: string;
        };
        md: {
            option: string;
            choice: string;
            box: string;
            description: string;
        };
        lg: {
            root: string;
            list: string;
            option: string;
            choice: string;
            box: string;
            description: string;
        };
        xl: {
            root: string;
            list: string;
            option: string;
            choice: string;
            box: string;
            description: string;
        };
    };
}, {
    root: string;
    list: string;
    option: string;
    choice: string;
    box: string;
    content: string;
    label: string;
    description: string;
}>>>;
export type RadioGroupVariants = VariantProps<typeof radioGroup>;
