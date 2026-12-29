import { type VariantProps } from "./tv";
export type { FieldsetControlProps } from "./core/fieldset";
export declare const fieldset: import("tailwind-variants").TVReturnType<{
    size: {
        xs: {
            legend: string;
            help: string;
            error: string;
        };
        sm: {
            legend: string;
            help: string;
            error: string;
        };
        md: {};
        lg: {};
        xl: {
            legend: string;
            help: string;
            error: string;
        };
    };
}, {
    root: string;
    legend: string;
    help: string;
    error: string;
}, undefined, {
    size: {
        xs: {
            root: string;
            legend: string;
        };
        sm: {
            root: string;
        };
        md: {};
        lg: {
            legend: string;
        };
        xl: {
            root: string;
            legend: string;
        };
    };
}, {
    root: string;
    legend: string;
}, import("tailwind-variants").TVReturnType<{
    size: {
        xs: {
            root: string;
            legend: string;
        };
        sm: {
            root: string;
        };
        md: {};
        lg: {
            legend: string;
        };
        xl: {
            root: string;
            legend: string;
        };
    };
}, {
    root: string;
    legend: string;
}, undefined, {
    size: {
        xs: {
            root: string;
            legend: string;
        };
        sm: {
            root: string;
        };
        md: {};
        lg: {
            legend: string;
        };
        xl: {
            root: string;
            legend: string;
        };
    };
}, {
    root: string;
    legend: string;
}, import("tailwind-variants").TVReturnTypeLike<{
    size: {
        xs: {
            root: string;
            legend: string;
        };
        sm: {
            root: string;
        };
        md: {};
        lg: {
            legend: string;
        };
        xl: {
            root: string;
            legend: string;
        };
    };
}, {
    root: string;
    legend: string;
}>>>;
export type FieldsetVariants = VariantProps<typeof fieldset>;
