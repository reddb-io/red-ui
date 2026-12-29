import { type VariantProps } from "./tv";
export declare const loadingIndicator: import("tailwind-variants").TVReturnType<{
    variant: {
        spinner: {};
        dots: {
            spinner: string;
            beat: string;
        };
        bars: {
            spinner: string;
            beat: string;
        };
        field: {
            spinner: string;
            track: string;
            head: string;
        };
        orbit: {
            spinner: string;
            head: string;
        };
    };
    size: {
        readonly xs: {
            readonly root: "[--reddb-glyph-size:var(--reddb-type-caption-glyph-size)] [--reddb-glyph-gap:var(--reddb-type-caption-glyph-gap)]";
            readonly label: "text-caption leading-tight";
        };
        readonly sm: {
            readonly root: "[--reddb-glyph-size:var(--reddb-type-caption-glyph-size)] [--reddb-glyph-gap:var(--reddb-type-caption-glyph-gap)]";
            readonly label: "text-caption leading-tight";
        };
        readonly md: {
            readonly root: "[--reddb-glyph-size:var(--reddb-type-label-glyph-size)] [--reddb-glyph-gap:var(--reddb-type-label-glyph-gap)]";
            readonly label: "text-label font-regular leading-tight";
        };
        readonly lg: {
            readonly root: "[--reddb-glyph-size:var(--reddb-type-body-glyph-size)] [--reddb-glyph-gap:var(--reddb-type-body-glyph-gap)]";
            readonly label: "text-body leading-tight";
        };
        readonly xl: {
            readonly root: "[--reddb-glyph-size:var(--reddb-spatial-icon-size-xl)] [--reddb-glyph-gap:var(--reddb-type-body-glyph-gap)]";
            readonly label: "text-body leading-tight";
        };
    };
    labelHidden: {
        readonly true: {
            readonly label: "sr-only";
        };
        readonly false: {
            readonly label: "";
            readonly spinner: "size-[var(--reddb-glyph-size)]";
        };
    };
    determinate: {
        true: {};
        false: {};
    };
}, {
    root: "inline-flex items-center justify-center gap-[var(--reddb-glyph-gap)] text-ink-muted";
    spinner: "shrink-0 motion-safe:animate-spin reddb-activity-loop motion-reduce:animate-pulse text-primary-text";
    track: "fill-none stroke-current opacity-25 motion-reduce:opacity-50";
    head: "fill-none stroke-current";
    beat: string;
    label: string;
}, undefined, {
    variant: {
        spinner: {};
        dots: {
            spinner: string;
            beat: string;
        };
        bars: {
            spinner: string;
            beat: string;
        };
        field: {
            spinner: string;
            track: string;
            head: string;
        };
        orbit: {
            spinner: string;
            head: string;
        };
    };
    size: {
        readonly xs: {
            readonly root: "[--reddb-glyph-size:var(--reddb-type-caption-glyph-size)] [--reddb-glyph-gap:var(--reddb-type-caption-glyph-gap)]";
            readonly label: "text-caption leading-tight";
        };
        readonly sm: {
            readonly root: "[--reddb-glyph-size:var(--reddb-type-caption-glyph-size)] [--reddb-glyph-gap:var(--reddb-type-caption-glyph-gap)]";
            readonly label: "text-caption leading-tight";
        };
        readonly md: {
            readonly root: "[--reddb-glyph-size:var(--reddb-type-label-glyph-size)] [--reddb-glyph-gap:var(--reddb-type-label-glyph-gap)]";
            readonly label: "text-label font-regular leading-tight";
        };
        readonly lg: {
            readonly root: "[--reddb-glyph-size:var(--reddb-type-body-glyph-size)] [--reddb-glyph-gap:var(--reddb-type-body-glyph-gap)]";
            readonly label: "text-body leading-tight";
        };
        readonly xl: {
            readonly root: "[--reddb-glyph-size:var(--reddb-spatial-icon-size-xl)] [--reddb-glyph-gap:var(--reddb-type-body-glyph-gap)]";
            readonly label: "text-body leading-tight";
        };
    };
    labelHidden: {
        readonly true: {
            readonly label: "sr-only";
        };
        readonly false: {
            readonly label: "";
            readonly spinner: "size-[var(--reddb-glyph-size)]";
        };
    };
    determinate: {
        true: {};
        false: {};
    };
}, {
    root: "inline-flex items-center justify-center gap-[var(--reddb-glyph-gap)] text-ink-muted";
    spinner: "shrink-0 motion-safe:animate-spin reddb-activity-loop motion-reduce:animate-pulse text-primary-text";
    track: "fill-none stroke-current opacity-25 motion-reduce:opacity-50";
    head: "fill-none stroke-current";
    beat: string;
    label: string;
}, import("tailwind-variants").TVReturnTypeLike<{
    variant: {
        spinner: {};
        dots: {
            spinner: string;
            beat: string;
        };
        bars: {
            spinner: string;
            beat: string;
        };
        field: {
            spinner: string;
            track: string;
            head: string;
        };
        orbit: {
            spinner: string;
            head: string;
        };
    };
    size: {
        readonly xs: {
            readonly root: "[--reddb-glyph-size:var(--reddb-type-caption-glyph-size)] [--reddb-glyph-gap:var(--reddb-type-caption-glyph-gap)]";
            readonly label: "text-caption leading-tight";
        };
        readonly sm: {
            readonly root: "[--reddb-glyph-size:var(--reddb-type-caption-glyph-size)] [--reddb-glyph-gap:var(--reddb-type-caption-glyph-gap)]";
            readonly label: "text-caption leading-tight";
        };
        readonly md: {
            readonly root: "[--reddb-glyph-size:var(--reddb-type-label-glyph-size)] [--reddb-glyph-gap:var(--reddb-type-label-glyph-gap)]";
            readonly label: "text-label font-regular leading-tight";
        };
        readonly lg: {
            readonly root: "[--reddb-glyph-size:var(--reddb-type-body-glyph-size)] [--reddb-glyph-gap:var(--reddb-type-body-glyph-gap)]";
            readonly label: "text-body leading-tight";
        };
        readonly xl: {
            readonly root: "[--reddb-glyph-size:var(--reddb-spatial-icon-size-xl)] [--reddb-glyph-gap:var(--reddb-type-body-glyph-gap)]";
            readonly label: "text-body leading-tight";
        };
    };
    labelHidden: {
        readonly true: {
            readonly label: "sr-only";
        };
        readonly false: {
            readonly label: "";
            readonly spinner: "size-[var(--reddb-glyph-size)]";
        };
    };
    determinate: {
        true: {};
        false: {};
    };
}, {
    root: "inline-flex items-center justify-center gap-[var(--reddb-glyph-gap)] text-ink-muted";
    spinner: "shrink-0 motion-safe:animate-spin reddb-activity-loop motion-reduce:animate-pulse text-primary-text";
    track: "fill-none stroke-current opacity-25 motion-reduce:opacity-50";
    head: "fill-none stroke-current";
    beat: string;
    label: string;
}>>;
export type LoadingIndicatorVariants = VariantProps<typeof loadingIndicator>;
export type LoadingIndicatorSize = NonNullable<LoadingIndicatorVariants["size"]>;
export declare const LOADING_INDICATOR_SIZES: readonly ["xs", "sm", "md", "lg", "xl"];
/** How the wait is drawn: `spinner` (default), `dots`, `bars`, `orbit` or the RedDB `field`. */
export type LoadingIndicatorVariant = NonNullable<LoadingIndicatorVariants["variant"]>;
export declare const LOADING_INDICATOR_VARIANTS: readonly ["spinner", "dots", "bars", "orbit", "field"];
/** How many dots or bars a beat variant draws. */
export declare const LOADING_INDICATOR_BEATS: {
    readonly dots: 3;
    readonly bars: 4;
};
/** The RedDB field in a 100-unit box: the brand's file silhouette, cut at 58 across and 38 down. */
export declare const LOADING_INDICATOR_FIELD = "M0 0 H58 L100 38 V100 H0 Z";
