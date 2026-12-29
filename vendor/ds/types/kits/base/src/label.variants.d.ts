import { type VariantProps } from "./tv";
export declare const label: import("tailwind-variants").TVReturnType<{} | {
    size: {
        xs: import("tailwind-variants").ClassValue | {};
        sm: import("tailwind-variants").ClassValue | {};
        md: import("tailwind-variants").ClassValue | {};
        lg: import("tailwind-variants").ClassValue | {};
        xl: import("tailwind-variants").ClassValue | {};
    };
}, undefined, undefined, {
    size: {
        xs: "text-caption font-medium";
        sm: "text-label";
        md: "text-label";
        lg: "text-body font-medium";
        xl: "text-body font-medium";
    };
}, undefined, import("tailwind-variants").TVReturnType<{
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
}, undefined>>>;
export type LabelVariants = VariantProps<typeof label>;
