import { type VariantProps } from "./tv";
export declare const compositionRegion: import("tailwind-variants").TVReturnType<{
    chrome: {
        readonly default: "";
        readonly bare: "[--reddb-composition-inset:0px]";
    };
    surface: {
        readonly base: "bg-elevation-base-surface text-foreground";
        readonly raised: "bg-elevation-raised-surface text-foreground";
        readonly sunken: "bg-elevation-sunken-surface text-elevation-sunken-foreground";
        readonly overlay: "bg-elevation-overlay-surface text-elevation-overlay-foreground";
    };
    accentTone: {
        readonly neutral: "";
        readonly info: "[--reddb-composition-accent:var(--reddb-color-feedback-info-foreground)]";
        readonly success: "[--reddb-composition-accent:var(--reddb-color-feedback-success-foreground)]";
        readonly warning: "[--reddb-composition-accent:var(--reddb-color-feedback-warning-foreground)]";
        readonly danger: "[--reddb-composition-accent:var(--reddb-color-feedback-danger-foreground)]";
    };
}, undefined, undefined, {
    chrome: {
        readonly default: "";
        readonly bare: "[--reddb-composition-inset:0px]";
    };
    surface: {
        readonly base: "bg-elevation-base-surface text-foreground";
        readonly raised: "bg-elevation-raised-surface text-foreground";
        readonly sunken: "bg-elevation-sunken-surface text-elevation-sunken-foreground";
        readonly overlay: "bg-elevation-overlay-surface text-elevation-overlay-foreground";
    };
    accentTone: {
        readonly neutral: "";
        readonly info: "[--reddb-composition-accent:var(--reddb-color-feedback-info-foreground)]";
        readonly success: "[--reddb-composition-accent:var(--reddb-color-feedback-success-foreground)]";
        readonly warning: "[--reddb-composition-accent:var(--reddb-color-feedback-warning-foreground)]";
        readonly danger: "[--reddb-composition-accent:var(--reddb-color-feedback-danger-foreground)]";
    };
}, undefined, import("tailwind-variants").TVReturnTypeLike<{
    chrome: {
        readonly default: "";
        readonly bare: "[--reddb-composition-inset:0px]";
    };
    surface: {
        readonly base: "bg-elevation-base-surface text-foreground";
        readonly raised: "bg-elevation-raised-surface text-foreground";
        readonly sunken: "bg-elevation-sunken-surface text-elevation-sunken-foreground";
        readonly overlay: "bg-elevation-overlay-surface text-elevation-overlay-foreground";
    };
    accentTone: {
        readonly neutral: "";
        readonly info: "[--reddb-composition-accent:var(--reddb-color-feedback-info-foreground)]";
        readonly success: "[--reddb-composition-accent:var(--reddb-color-feedback-success-foreground)]";
        readonly warning: "[--reddb-composition-accent:var(--reddb-color-feedback-warning-foreground)]";
        readonly danger: "[--reddb-composition-accent:var(--reddb-color-feedback-danger-foreground)]";
    };
}, undefined>>;
export type CompositionRegionVariants = VariantProps<typeof compositionRegion>;
export { COMPOSITION_CHROMES, COMPOSITION_CSS_VARS, COMPOSITION_SURFACES, type CompositionChrome, type CompositionSurface, } from "./core/composition";
