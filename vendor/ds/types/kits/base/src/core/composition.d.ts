export declare const COMPOSITION_CHROMES: readonly ["default", "bare"];
export type CompositionChrome = (typeof COMPOSITION_CHROMES)[number];
export declare const COMPOSITION_SURFACES: readonly ["base", "raised", "sunken", "overlay"];
export type CompositionSurface = (typeof COMPOSITION_SURFACES)[number];
/** CSS custom properties that carry inheritable composition context on the Web. */
export declare const COMPOSITION_CSS_VARS: {
    /** Overrides child outer inset when embedded inside a parent container (e.g. `0px` in `bare` chrome). */
    readonly inset: "--reddb-composition-inset";
    /** Overrides child semantic accent (e.g. a tonal KpiCard painting an embedded Sparkline). */
    readonly accent: "--reddb-composition-accent";
};
