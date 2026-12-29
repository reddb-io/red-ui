import { type VariantProps } from "./tv";
export declare const tooltipSpec: import("tailwind-variants").TVReturnType<{
    size: {
        xs: "px-[var(--reddb-spatial-gap-md)] min-h-[var(--reddb-spatial-control-height-2xs)]";
        sm: "px-[var(--reddb-spatial-gap-md)] min-h-[var(--reddb-spatial-control-height-xs)]";
        md: "";
        lg: "min-h-[var(--reddb-spatial-control-height-md)] text-label";
        xl: "px-[var(--reddb-spatial-inset-md)] min-h-[var(--reddb-spatial-control-height-lg)] text-body";
    };
}, undefined, "flex items-center px-[var(--reddb-spatial-inset-sm)] min-h-[var(--reddb-spatial-control-height-sm)] rounded-md bg-elevation-overlay-surface border border-elevation-overlay-border text-foreground text-caption", {
    size: {
        xs: "px-[var(--reddb-spatial-gap-md)] min-h-[var(--reddb-spatial-control-height-2xs)]";
        sm: "px-[var(--reddb-spatial-gap-md)] min-h-[var(--reddb-spatial-control-height-xs)]";
        md: "";
        lg: "min-h-[var(--reddb-spatial-control-height-md)] text-label";
        xl: "px-[var(--reddb-spatial-inset-md)] min-h-[var(--reddb-spatial-control-height-lg)] text-body";
    };
}, undefined, import("tailwind-variants").TVReturnTypeLike<{
    size: {
        xs: "px-[var(--reddb-spatial-gap-md)] min-h-[var(--reddb-spatial-control-height-2xs)]";
        sm: "px-[var(--reddb-spatial-gap-md)] min-h-[var(--reddb-spatial-control-height-xs)]";
        md: "";
        lg: "min-h-[var(--reddb-spatial-control-height-md)] text-label";
        xl: "px-[var(--reddb-spatial-inset-md)] min-h-[var(--reddb-spatial-control-height-lg)] text-body";
    };
}, undefined>>;
export type TooltipSpecVariants = VariantProps<typeof tooltipSpec>;
export declare const TOOLTIP_SPEC_SIZE_OPTIONS: readonly ["xs", "sm", "md", "lg", "xl"];
