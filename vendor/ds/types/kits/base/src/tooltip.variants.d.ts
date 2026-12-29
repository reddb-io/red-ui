import { type VariantProps } from "./tv";
/** Token-only supplemental content appearance; behavior remains in Tooltip.svelte. */
export declare const tooltip: import("tailwind-variants").TVReturnType<{} | {
    size: {
        xs: import("tailwind-variants").ClassValue | {
            base?: import("tailwind-variants").ClassValue;
        };
        sm: import("tailwind-variants").ClassValue | {
            base?: import("tailwind-variants").ClassValue;
        };
        md: import("tailwind-variants").ClassValue | {
            base?: import("tailwind-variants").ClassValue;
        };
        lg: import("tailwind-variants").ClassValue | {
            base?: import("tailwind-variants").ClassValue;
        };
        xl: import("tailwind-variants").ClassValue | {
            base?: import("tailwind-variants").ClassValue;
        };
    };
}, undefined, string, {
    size: {
        xs: "px-[var(--reddb-spatial-gap-md)] min-h-[var(--reddb-spatial-control-height-2xs)]";
        sm: "px-[var(--reddb-spatial-gap-md)] min-h-[var(--reddb-spatial-control-height-xs)]";
        md: "";
        lg: "min-h-[var(--reddb-spatial-control-height-md)] text-label";
        xl: "px-[var(--reddb-spatial-inset-md)] min-h-[var(--reddb-spatial-control-height-lg)] text-body";
    };
}, undefined, import("tailwind-variants").TVReturnType<{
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
}, undefined>>>;
export type TooltipVariants = VariantProps<typeof tooltip>;
