import { type VariantProps } from "./tv";
export declare const labelSpec: import("tailwind-variants").TVReturnType<{
    size: {
        xs: "text-caption font-medium";
        sm: "text-label";
        md: "text-label";
        lg: "text-body font-medium";
        xl: "text-body font-medium";
    };
}, undefined, "text-foreground", {
    size: {
        xs: "text-caption font-medium";
        sm: "text-label";
        md: "text-label";
        lg: "text-body font-medium";
        xl: "text-body font-medium";
    };
}, undefined, import("tailwind-variants").TVReturnTypeLike<{
    size: {
        xs: "text-caption font-medium";
        sm: "text-label";
        md: "text-label";
        lg: "text-body font-medium";
        xl: "text-body font-medium";
    };
}, undefined>>;
export type LabelSpecVariants = VariantProps<typeof labelSpec>;
export declare const LABEL_SPEC_SIZE_OPTIONS: readonly ["xs", "sm", "md", "lg", "xl"];
