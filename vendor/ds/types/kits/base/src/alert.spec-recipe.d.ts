import { type VariantProps } from "./tv";
export declare const alertSpec: import("tailwind-variants").TVReturnType<{
    size: {
        xs: "px-[var(--reddb-spatial-gap-md)] py-[var(--reddb-spatial-gap-sm)] text-caption";
        sm: "px-[var(--reddb-spatial-inset-sm)] py-[var(--reddb-spatial-gap-md)] text-label";
        md: "px-[var(--reddb-spatial-inset-md)] py-[var(--reddb-spatial-inset-sm)] text-body";
        lg: "px-[var(--reddb-spatial-inset-lg)] py-[var(--reddb-spatial-inset-md)] text-body";
        xl: "px-[var(--reddb-spatial-inset-lg)] py-[var(--reddb-spatial-inset-lg)] text-heading font-regular";
    };
}, undefined, "rounded-md border border-transparent", {
    size: {
        xs: "px-[var(--reddb-spatial-gap-md)] py-[var(--reddb-spatial-gap-sm)] text-caption";
        sm: "px-[var(--reddb-spatial-inset-sm)] py-[var(--reddb-spatial-gap-md)] text-label";
        md: "px-[var(--reddb-spatial-inset-md)] py-[var(--reddb-spatial-inset-sm)] text-body";
        lg: "px-[var(--reddb-spatial-inset-lg)] py-[var(--reddb-spatial-inset-md)] text-body";
        xl: "px-[var(--reddb-spatial-inset-lg)] py-[var(--reddb-spatial-inset-lg)] text-heading font-regular";
    };
}, undefined, import("tailwind-variants").TVReturnTypeLike<{
    size: {
        xs: "px-[var(--reddb-spatial-gap-md)] py-[var(--reddb-spatial-gap-sm)] text-caption";
        sm: "px-[var(--reddb-spatial-inset-sm)] py-[var(--reddb-spatial-gap-md)] text-label";
        md: "px-[var(--reddb-spatial-inset-md)] py-[var(--reddb-spatial-inset-sm)] text-body";
        lg: "px-[var(--reddb-spatial-inset-lg)] py-[var(--reddb-spatial-inset-md)] text-body";
        xl: "px-[var(--reddb-spatial-inset-lg)] py-[var(--reddb-spatial-inset-lg)] text-heading font-regular";
    };
}, undefined>>;
export type AlertSpecVariants = VariantProps<typeof alertSpec>;
export declare const ALERT_SPEC_SIZE_OPTIONS: readonly ["xs", "sm", "md", "lg", "xl"];
