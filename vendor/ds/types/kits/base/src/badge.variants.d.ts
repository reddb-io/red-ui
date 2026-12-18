import { type VariantProps } from "./tv";
import type { Tone } from "./tone";
/** How strongly a Badge's tone is drawn — its emphasis axis. */
export declare const BADGE_VARIANTS: readonly ["tinted", "filled", "outline"];
export type BadgeVariant = (typeof BADGE_VARIANTS)[number];
/**
 * A Badge's four sizes, each relative to Density: `sm` is the everyday chip,
 * `xs` a dense inline tag (an HTTP method in a request list), `md` and `lg`
 * sit beside controls of the same size. The Spec owns their geometry.
 */
export declare const BADGE_SIZES: readonly ["xs", "sm", "md", "lg"];
export type BadgeSize = (typeof BADGE_SIZES)[number];
/**
 * A categorical colour from the six data-series roles, for a Badge that names
 * a kind rather than a status: an HTTP method, a language, a region. It
 * replaces the tone's colour at the same emphasis; the text still carries the
 * meaning.
 */
export declare const BADGE_SERIES: readonly ["series-1", "series-2", "series-3", "series-4", "series-5", "series-6"];
export type BadgeSeries = (typeof BADGE_SERIES)[number];
export declare const badge: import("tailwind-variants").TVReturnType<{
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
    series: Record<BadgeSeries, string>;
}, undefined, "leading-tight whitespace-nowrap", {
    size: {
        xs: "px-[var(--reddb-spatial-gap-sm)] min-h-[var(--reddb-spatial-control-height-xs)] rounded-sm";
        sm: "px-[var(--reddb-spatial-gap-md)] min-h-[var(--reddb-spatial-control-height-xs)]";
        md: "gap-[var(--reddb-glyph-gap)] [--reddb-glyph-size:var(--reddb-type-label-glyph-size)] [--reddb-glyph-gap:var(--reddb-type-label-glyph-gap)] px-[var(--reddb-spatial-inset-sm)] min-h-[var(--reddb-spatial-control-height-sm)] text-label";
        lg: "gap-[var(--reddb-glyph-gap)] [--reddb-glyph-size:var(--reddb-type-label-glyph-size)] [--reddb-glyph-gap:var(--reddb-type-label-glyph-gap)] px-[var(--reddb-spatial-inset-md)] min-h-[var(--reddb-spatial-control-height-md)] text-label";
    };
}, undefined, import("tailwind-variants").TVReturnType<{
    size: {
        xs: "px-[var(--reddb-spatial-gap-sm)] min-h-[var(--reddb-spatial-control-height-xs)] rounded-sm";
        sm: "px-[var(--reddb-spatial-gap-md)] min-h-[var(--reddb-spatial-control-height-xs)]";
        md: "gap-[var(--reddb-glyph-gap)] [--reddb-glyph-size:var(--reddb-type-label-glyph-size)] [--reddb-glyph-gap:var(--reddb-type-label-glyph-gap)] px-[var(--reddb-spatial-inset-sm)] min-h-[var(--reddb-spatial-control-height-sm)] text-label";
        lg: "gap-[var(--reddb-glyph-gap)] [--reddb-glyph-size:var(--reddb-type-label-glyph-size)] [--reddb-glyph-gap:var(--reddb-type-label-glyph-gap)] px-[var(--reddb-spatial-inset-md)] min-h-[var(--reddb-spatial-control-height-md)] text-label";
    };
}, undefined, "inline-flex flex-row items-center justify-center gap-[var(--reddb-glyph-gap)] [--reddb-glyph-size:var(--reddb-type-caption-glyph-size)] [--reddb-glyph-gap:var(--reddb-type-caption-glyph-gap)] rounded-md border border-transparent text-caption font-medium", {
    size: {
        xs: "px-[var(--reddb-spatial-gap-sm)] min-h-[var(--reddb-spatial-control-height-xs)] rounded-sm";
        sm: "px-[var(--reddb-spatial-gap-md)] min-h-[var(--reddb-spatial-control-height-xs)]";
        md: "gap-[var(--reddb-glyph-gap)] [--reddb-glyph-size:var(--reddb-type-label-glyph-size)] [--reddb-glyph-gap:var(--reddb-type-label-glyph-gap)] px-[var(--reddb-spatial-inset-sm)] min-h-[var(--reddb-spatial-control-height-sm)] text-label";
        lg: "gap-[var(--reddb-glyph-gap)] [--reddb-glyph-size:var(--reddb-type-label-glyph-size)] [--reddb-glyph-gap:var(--reddb-type-label-glyph-gap)] px-[var(--reddb-spatial-inset-md)] min-h-[var(--reddb-spatial-control-height-md)] text-label";
    };
}, undefined, import("tailwind-variants").TVReturnTypeLike<{
    size: {
        xs: "px-[var(--reddb-spatial-gap-sm)] min-h-[var(--reddb-spatial-control-height-xs)] rounded-sm";
        sm: "px-[var(--reddb-spatial-gap-md)] min-h-[var(--reddb-spatial-control-height-xs)]";
        md: "gap-[var(--reddb-glyph-gap)] [--reddb-glyph-size:var(--reddb-type-label-glyph-size)] [--reddb-glyph-gap:var(--reddb-type-label-glyph-gap)] px-[var(--reddb-spatial-inset-sm)] min-h-[var(--reddb-spatial-control-height-sm)] text-label";
        lg: "gap-[var(--reddb-glyph-gap)] [--reddb-glyph-size:var(--reddb-type-label-glyph-size)] [--reddb-glyph-gap:var(--reddb-type-label-glyph-gap)] px-[var(--reddb-spatial-inset-md)] min-h-[var(--reddb-spatial-control-height-md)] text-label";
    };
}, undefined>>>;
export type BadgeVariants = VariantProps<typeof badge>;
export type BadgeTone = Tone;
