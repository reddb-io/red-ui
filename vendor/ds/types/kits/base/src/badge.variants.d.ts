import { type VariantProps } from "./tv";
import type { Tone } from "./tone";
/** How strongly a Badge's tone is drawn — its emphasis axis. */
export declare const BADGE_VARIANTS: readonly ["tinted", "filled", "outline", "neutral", "text"];
export type BadgeVariant = (typeof BADGE_VARIANTS)[number];
/**
 * A Badge's eight sizes, on the control scale: each is the control height of
 * its name, relative to Density, so a Badge sits level with a control of the
 * same size. `2xs`, the default, is the compact chip (16px at Tiny); `3xs` an
 * inline tag; `xs` and up sit beside controls. The Spec owns their geometry.
 */
export declare const BADGE_SIZES: readonly ["3xs", "2xs", "xs", "sm", "md", "lg", "xl", "2xl"];
export type BadgeSize = (typeof BADGE_SIZES)[number];
/**
 * A categorical colour from the six data-series roles, or the Highlight (the
 * Brand house red, at most once per view), for a Badge that names a kind
 * rather than a status: an HTTP method, a language, a region. It replaces the
 * tone's colour at the same emphasis; the text still carries the meaning.
 */
export declare const BADGE_SERIES: readonly ["series-1", "series-2", "series-3", "series-4", "series-5", "series-6", "series-highlight"];
export type BadgeSeries = (typeof BADGE_SERIES)[number];
export declare const badge: import("tailwind-variants").TVReturnType<{
    tone: {
        readonly neutral: "";
        readonly info: "";
        readonly success: "";
        readonly warning: "";
        readonly danger: "";
    };
    series: Record<BadgeSeries, string>;
    mono: {
        true: "font-code";
        false: "";
    };
    tag: {
        true: "text-tag";
        false: "";
    };
}, undefined, "leading-tight whitespace-nowrap", {
    size: {
        "3xs": "px-[var(--reddb-spatial-gap-sm)] min-h-[var(--reddb-spatial-control-height-3xs)] rounded-sm";
        "2xs": "px-[var(--reddb-spatial-gap-md)] min-h-[var(--reddb-spatial-control-height-2xs)]";
        xs: "px-[var(--reddb-spatial-gap-md)] min-h-[var(--reddb-spatial-control-height-xs)]";
        sm: "px-[var(--reddb-spatial-gap-md)] min-h-[var(--reddb-spatial-control-height-sm)]";
        md: "gap-[var(--reddb-glyph-gap)] [--reddb-glyph-size:var(--reddb-type-label-glyph-size)] [--reddb-glyph-gap:var(--reddb-type-label-glyph-gap)] px-[var(--reddb-spatial-inset-sm)] min-h-[var(--reddb-spatial-control-height-md)] text-label";
        lg: "gap-[var(--reddb-glyph-gap)] [--reddb-glyph-size:var(--reddb-type-label-glyph-size)] [--reddb-glyph-gap:var(--reddb-type-label-glyph-gap)] px-[var(--reddb-spatial-inset-md)] min-h-[var(--reddb-spatial-control-height-lg)] text-label";
        xl: "gap-[var(--reddb-glyph-gap)] [--reddb-glyph-size:var(--reddb-type-label-glyph-size)] [--reddb-glyph-gap:var(--reddb-type-label-glyph-gap)] px-[var(--reddb-spatial-inset-lg)] min-h-[var(--reddb-spatial-control-height-xl)] text-label";
        "2xl": "gap-[var(--reddb-glyph-gap)] [--reddb-glyph-size:var(--reddb-type-label-glyph-size)] [--reddb-glyph-gap:var(--reddb-type-label-glyph-gap)] px-[var(--reddb-spatial-inset-lg)] min-h-[var(--reddb-spatial-control-height-2xl)] text-label";
    };
    variant: {
        tinted: "";
        filled: "";
        outline: "";
        neutral: "";
        text: "px-0 border-0";
    };
}, undefined, import("tailwind-variants").TVReturnType<{
    size: {
        "3xs": "px-[var(--reddb-spatial-gap-sm)] min-h-[var(--reddb-spatial-control-height-3xs)] rounded-sm";
        "2xs": "px-[var(--reddb-spatial-gap-md)] min-h-[var(--reddb-spatial-control-height-2xs)]";
        xs: "px-[var(--reddb-spatial-gap-md)] min-h-[var(--reddb-spatial-control-height-xs)]";
        sm: "px-[var(--reddb-spatial-gap-md)] min-h-[var(--reddb-spatial-control-height-sm)]";
        md: "gap-[var(--reddb-glyph-gap)] [--reddb-glyph-size:var(--reddb-type-label-glyph-size)] [--reddb-glyph-gap:var(--reddb-type-label-glyph-gap)] px-[var(--reddb-spatial-inset-sm)] min-h-[var(--reddb-spatial-control-height-md)] text-label";
        lg: "gap-[var(--reddb-glyph-gap)] [--reddb-glyph-size:var(--reddb-type-label-glyph-size)] [--reddb-glyph-gap:var(--reddb-type-label-glyph-gap)] px-[var(--reddb-spatial-inset-md)] min-h-[var(--reddb-spatial-control-height-lg)] text-label";
        xl: "gap-[var(--reddb-glyph-gap)] [--reddb-glyph-size:var(--reddb-type-label-glyph-size)] [--reddb-glyph-gap:var(--reddb-type-label-glyph-gap)] px-[var(--reddb-spatial-inset-lg)] min-h-[var(--reddb-spatial-control-height-xl)] text-label";
        "2xl": "gap-[var(--reddb-glyph-gap)] [--reddb-glyph-size:var(--reddb-type-label-glyph-size)] [--reddb-glyph-gap:var(--reddb-type-label-glyph-gap)] px-[var(--reddb-spatial-inset-lg)] min-h-[var(--reddb-spatial-control-height-2xl)] text-label";
    };
    variant: {
        tinted: "";
        filled: "";
        outline: "";
        neutral: "";
        text: "px-0 border-0";
    };
}, undefined, "inline-flex flex-row items-center justify-center gap-[var(--reddb-glyph-gap)] [--reddb-glyph-size:var(--reddb-type-caption-glyph-size)] [--reddb-glyph-gap:var(--reddb-type-caption-glyph-gap)] rounded-md border border-transparent text-caption font-medium", {
    size: {
        "3xs": "px-[var(--reddb-spatial-gap-sm)] min-h-[var(--reddb-spatial-control-height-3xs)] rounded-sm";
        "2xs": "px-[var(--reddb-spatial-gap-md)] min-h-[var(--reddb-spatial-control-height-2xs)]";
        xs: "px-[var(--reddb-spatial-gap-md)] min-h-[var(--reddb-spatial-control-height-xs)]";
        sm: "px-[var(--reddb-spatial-gap-md)] min-h-[var(--reddb-spatial-control-height-sm)]";
        md: "gap-[var(--reddb-glyph-gap)] [--reddb-glyph-size:var(--reddb-type-label-glyph-size)] [--reddb-glyph-gap:var(--reddb-type-label-glyph-gap)] px-[var(--reddb-spatial-inset-sm)] min-h-[var(--reddb-spatial-control-height-md)] text-label";
        lg: "gap-[var(--reddb-glyph-gap)] [--reddb-glyph-size:var(--reddb-type-label-glyph-size)] [--reddb-glyph-gap:var(--reddb-type-label-glyph-gap)] px-[var(--reddb-spatial-inset-md)] min-h-[var(--reddb-spatial-control-height-lg)] text-label";
        xl: "gap-[var(--reddb-glyph-gap)] [--reddb-glyph-size:var(--reddb-type-label-glyph-size)] [--reddb-glyph-gap:var(--reddb-type-label-glyph-gap)] px-[var(--reddb-spatial-inset-lg)] min-h-[var(--reddb-spatial-control-height-xl)] text-label";
        "2xl": "gap-[var(--reddb-glyph-gap)] [--reddb-glyph-size:var(--reddb-type-label-glyph-size)] [--reddb-glyph-gap:var(--reddb-type-label-glyph-gap)] px-[var(--reddb-spatial-inset-lg)] min-h-[var(--reddb-spatial-control-height-2xl)] text-label";
    };
    variant: {
        tinted: "";
        filled: "";
        outline: "";
        neutral: "";
        text: "px-0 border-0";
    };
}, undefined, import("tailwind-variants").TVReturnTypeLike<{
    size: {
        "3xs": "px-[var(--reddb-spatial-gap-sm)] min-h-[var(--reddb-spatial-control-height-3xs)] rounded-sm";
        "2xs": "px-[var(--reddb-spatial-gap-md)] min-h-[var(--reddb-spatial-control-height-2xs)]";
        xs: "px-[var(--reddb-spatial-gap-md)] min-h-[var(--reddb-spatial-control-height-xs)]";
        sm: "px-[var(--reddb-spatial-gap-md)] min-h-[var(--reddb-spatial-control-height-sm)]";
        md: "gap-[var(--reddb-glyph-gap)] [--reddb-glyph-size:var(--reddb-type-label-glyph-size)] [--reddb-glyph-gap:var(--reddb-type-label-glyph-gap)] px-[var(--reddb-spatial-inset-sm)] min-h-[var(--reddb-spatial-control-height-md)] text-label";
        lg: "gap-[var(--reddb-glyph-gap)] [--reddb-glyph-size:var(--reddb-type-label-glyph-size)] [--reddb-glyph-gap:var(--reddb-type-label-glyph-gap)] px-[var(--reddb-spatial-inset-md)] min-h-[var(--reddb-spatial-control-height-lg)] text-label";
        xl: "gap-[var(--reddb-glyph-gap)] [--reddb-glyph-size:var(--reddb-type-label-glyph-size)] [--reddb-glyph-gap:var(--reddb-type-label-glyph-gap)] px-[var(--reddb-spatial-inset-lg)] min-h-[var(--reddb-spatial-control-height-xl)] text-label";
        "2xl": "gap-[var(--reddb-glyph-gap)] [--reddb-glyph-size:var(--reddb-type-label-glyph-size)] [--reddb-glyph-gap:var(--reddb-type-label-glyph-gap)] px-[var(--reddb-spatial-inset-lg)] min-h-[var(--reddb-spatial-control-height-2xl)] text-label";
    };
    variant: {
        tinted: "";
        filled: "";
        outline: "";
        neutral: "";
        text: "px-0 border-0";
    };
}, undefined>>>;
export type BadgeVariants = VariantProps<typeof badge>;
export type BadgeTone = Tone;
