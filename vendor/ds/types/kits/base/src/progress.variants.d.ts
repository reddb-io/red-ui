import { type VariantProps } from "./tv";
export declare const progress: import("tailwind-variants").TVReturnType<{
    tone: {
        neutral: {
            indicator: "bg-foreground";
        };
        info: {
            indicator: "bg-feedback-info-foreground";
        };
        success: {
            indicator: "bg-feedback-success-foreground";
        };
        warning: {
            indicator: "bg-feedback-warning-foreground";
        };
        danger: {
            indicator: "bg-feedback-danger-foreground";
        };
    };
    indeterminate: {
        true: {
            indicator: string;
        };
        false: {
            indicator: string;
        };
    };
}, {
    summary: string;
    indicator: string;
}, undefined, {
    size: {
        xs: {
            label: string;
            value: string;
            track: string;
        };
        sm: {
            label: string;
            value: string;
            track: string;
        };
        md: {};
        lg: {
            root: string;
            label: string;
            value: string;
            track: string;
        };
        xl: {
            root: string;
            label: string;
            value: string;
            track: string;
        };
    };
}, {
    root: string;
    label: string;
    value: string;
    track: string;
}, import("tailwind-variants").TVReturnType<{
    size: {
        xs: {
            label: string;
            value: string;
            track: string;
        };
        sm: {
            label: string;
            value: string;
            track: string;
        };
        md: {};
        lg: {
            root: string;
            label: string;
            value: string;
            track: string;
        };
        xl: {
            root: string;
            label: string;
            value: string;
            track: string;
        };
    };
}, {
    root: string;
    label: string;
    value: string;
    track: string;
}, undefined, {
    size: {
        xs: {
            label: string;
            value: string;
            track: string;
        };
        sm: {
            label: string;
            value: string;
            track: string;
        };
        md: {};
        lg: {
            root: string;
            label: string;
            value: string;
            track: string;
        };
        xl: {
            root: string;
            label: string;
            value: string;
            track: string;
        };
    };
}, {
    root: string;
    label: string;
    value: string;
    track: string;
}, import("tailwind-variants").TVReturnTypeLike<{
    size: {
        xs: {
            label: string;
            value: string;
            track: string;
        };
        sm: {
            label: string;
            value: string;
            track: string;
        };
        md: {};
        lg: {
            root: string;
            label: string;
            value: string;
            track: string;
        };
        xl: {
            root: string;
            label: string;
            value: string;
            track: string;
        };
    };
}, {
    root: string;
    label: string;
    value: string;
    track: string;
}>>>;
export type ProgressVariants = VariantProps<typeof progress>;
