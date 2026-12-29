import { type Tone } from "@reddb-io/design-system/base/recipes";
import { type VariantProps } from "@reddb-io/design-system/base/recipes";
/** How strongly a Pill's tone is drawn — its emphasis axis. */
export declare const PILL_VARIANTS: readonly ["tinted", "filled", "outline"];
export type PillVariant = (typeof PILL_VARIANTS)[number];
/** The tones a Pill accepts: the shared vocabulary. */
export declare const PILL_TONES: readonly ["neutral", "info", "success", "warning", "danger"];
export type PillTone = Tone;
export declare const pill: import("tailwind-variants").TVReturnType<{
    tone: {
        readonly neutral: "";
        readonly info: "";
        readonly success: "";
        readonly warning: "";
        readonly danger: "";
    };
    variant: {
        readonly tinted: "";
        readonly filled: "";
        readonly outline: "";
    };
}, undefined, "whitespace-nowrap", {
    size: {
        xs: "px-[var(--reddb-spatial-gap-md)] min-h-[var(--reddb-spatial-control-height-xs)] text-caption font-regular leading-tight";
        sm: "px-[var(--reddb-spatial-gap-md)] min-h-[var(--reddb-spatial-control-height-sm)] text-caption font-regular leading-tight";
        md: "";
        lg: "gap-[var(--reddb-spatial-gap-md)] px-[var(--reddb-spatial-inset-md)] min-h-[var(--reddb-spatial-control-height-lg)]";
        xl: "gap-[var(--reddb-spatial-gap-md)] px-[var(--reddb-spatial-inset-md)] min-h-[var(--reddb-spatial-control-height-xl)] text-heading font-regular leading-tight";
    };
}, undefined, import("tailwind-variants").TVReturnType<{
    size: {
        xs: "px-[var(--reddb-spatial-gap-md)] min-h-[var(--reddb-spatial-control-height-xs)] text-caption font-regular leading-tight";
        sm: "px-[var(--reddb-spatial-gap-md)] min-h-[var(--reddb-spatial-control-height-sm)] text-caption font-regular leading-tight";
        md: "";
        lg: "gap-[var(--reddb-spatial-gap-md)] px-[var(--reddb-spatial-inset-md)] min-h-[var(--reddb-spatial-control-height-lg)]";
        xl: "gap-[var(--reddb-spatial-gap-md)] px-[var(--reddb-spatial-inset-md)] min-h-[var(--reddb-spatial-control-height-xl)] text-heading font-regular leading-tight";
    };
}, undefined, "inline-flex flex-row items-center gap-[var(--reddb-spatial-gap-sm)] px-[var(--reddb-spatial-inset-sm)] min-h-[var(--reddb-spatial-control-height-md)] rounded-full border border-transparent text-body font-regular leading-tight", {
    size: {
        xs: "px-[var(--reddb-spatial-gap-md)] min-h-[var(--reddb-spatial-control-height-xs)] text-caption font-regular leading-tight";
        sm: "px-[var(--reddb-spatial-gap-md)] min-h-[var(--reddb-spatial-control-height-sm)] text-caption font-regular leading-tight";
        md: "";
        lg: "gap-[var(--reddb-spatial-gap-md)] px-[var(--reddb-spatial-inset-md)] min-h-[var(--reddb-spatial-control-height-lg)]";
        xl: "gap-[var(--reddb-spatial-gap-md)] px-[var(--reddb-spatial-inset-md)] min-h-[var(--reddb-spatial-control-height-xl)] text-heading font-regular leading-tight";
    };
}, undefined, import("tailwind-variants").TVReturnTypeLike<{
    size: {
        xs: "px-[var(--reddb-spatial-gap-md)] min-h-[var(--reddb-spatial-control-height-xs)] text-caption font-regular leading-tight";
        sm: "px-[var(--reddb-spatial-gap-md)] min-h-[var(--reddb-spatial-control-height-sm)] text-caption font-regular leading-tight";
        md: "";
        lg: "gap-[var(--reddb-spatial-gap-md)] px-[var(--reddb-spatial-inset-md)] min-h-[var(--reddb-spatial-control-height-lg)]";
        xl: "gap-[var(--reddb-spatial-gap-md)] px-[var(--reddb-spatial-inset-md)] min-h-[var(--reddb-spatial-control-height-xl)] text-heading font-regular leading-tight";
    };
}, undefined>>>;
/**
 * The dismiss affordance, styled to inherit the Pill's own colour. The glyph
 * stays small, but its hit area is the target floor centred on it (`hitArea`): 24px under a fine pointer (WCAG 2.2 SC 2.5.8), 44px under a
 * coarse one. Its rest, hover,
 * pressed and focus states are the quiet-control contract the component wraps
 * it in (wave 6A).
 */
export declare const pillDismiss: import("tailwind-variants").TVReturnType<{} | {} | {}, undefined, string, {} | {}, undefined, import("tailwind-variants").TVReturnTypeLike<unknown, undefined>>;
export type PillVariants = VariantProps<typeof pill>;
/** Every Pill size, smallest first. */
export declare const PILL_SIZES: readonly ["xs", "sm", "md", "lg", "xl"];
export type PillSize = (typeof PILL_SIZES)[number];
