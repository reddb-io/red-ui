import { type VariantProps } from "./tv";
/**
 * The drawn box every native choice shares: Checkbox squares it and adds the
 * mixed fill, RadioGroup rounds it. The mixed fill stays Checkbox's alone — a
 * radio matches `:indeterminate` whenever its group has no choice yet.
 */
export declare const choiceBox: string;
export declare const checkbox: import("tailwind-variants").TVReturnType<{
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
            mark: string;
        };
        xl: {
            root: string;
            mark: string;
        };
    };
}, {
    root: string;
    control: string;
    box: string;
    mark: string;
}, undefined, {
    size: {
        xs: {
            root: string;
            box: string;
        };
        sm: {
            root: string;
            box: string;
        };
        md: {
            root: string;
            box: string;
        };
        lg: {
            root: string;
            box: string;
        };
        xl: {
            root: string;
            box: string;
        };
    };
}, {
    root: string;
    box: string;
}, import("tailwind-variants").TVReturnType<{
    size: {
        xs: {
            root: string;
            box: string;
        };
        sm: {
            root: string;
            box: string;
        };
        md: {
            root: string;
            box: string;
        };
        lg: {
            root: string;
            box: string;
        };
        xl: {
            root: string;
            box: string;
        };
    };
}, {
    root: string;
    box: string;
}, undefined, {
    size: {
        xs: {
            root: string;
            box: string;
        };
        sm: {
            root: string;
            box: string;
        };
        md: {
            root: string;
            box: string;
        };
        lg: {
            root: string;
            box: string;
        };
        xl: {
            root: string;
            box: string;
        };
    };
}, {
    root: string;
    box: string;
}, import("tailwind-variants").TVReturnTypeLike<{
    size: {
        xs: {
            root: string;
            box: string;
        };
        sm: {
            root: string;
            box: string;
        };
        md: {
            root: string;
            box: string;
        };
        lg: {
            root: string;
            box: string;
        };
        xl: {
            root: string;
            box: string;
        };
    };
}, {
    root: string;
    box: string;
}>>>;
export type CheckboxVariants = VariantProps<typeof checkbox>;
