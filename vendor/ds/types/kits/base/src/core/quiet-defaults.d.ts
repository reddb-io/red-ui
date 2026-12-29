/** The `data-theme` values a region can set. */
export declare const REGION_THEMES: readonly ["application", "marketing", "article"];
export type RegionTheme = (typeof REGION_THEMES)[number];
/** The `data-density` values a region can set. */
export declare const REGION_DENSITIES: readonly ["tiny", "compact", "comfortable", "spacious"];
export type RegionDensity = (typeof REGION_DENSITIES)[number];
/** The context key both adapters use to provide a region's axes. */
export declare const QUIET_DEFAULTS_CONTEXT: unique symbol;
/** A region's Theme and Density as the nearest provider set them, and whether its defaults are quiet. */
export interface QuietDefaults {
    readonly theme?: RegionTheme;
    readonly density?: RegionDensity;
    readonly quiet: boolean;
}
/**
 * A region's axes: its own, else its parent region's. A nested region resets
 * the defaults by recomputing them, so a Compact or Marketing island inside a
 * Tiny Application workspace is loud again.
 */
export declare function quietDefaultsFor(own: {
    theme?: RegionTheme;
    density?: RegionDensity;
}, parent?: QuietDefaults): QuietDefaults;
/** Whether a component inside `region` draws its quiet emphasis when none is set. */
export declare function isQuiet(region?: QuietDefaults): boolean;
/** Tabs: the active label takes the red copy role only on the quiet `text` strip in a quiet region. */
export declare function tabsAccent(quiet: boolean, variant: "underline" | "text"): boolean;
/** Tabs: the quiet `text` tabs, else `underline`. */
export declare function tabsDefaultVariant(quiet: boolean): "underline" | "text";
/** ToggleGroup: the quiet `filled` group, else `outline`. */
export declare function toggleGroupDefaultVariant(quiet: boolean): "outline" | "filled";
/** Input: the quiet `filled` field, else `outline`. */
export declare function inputDefaultVariant(quiet: boolean): "outline" | "filled";
/** Disclosure: the quiet `flush` section, else `framed`. */
export declare function disclosureDefaultVariant(quiet: boolean): "framed" | "flush";
/**
 * Badge: a toned Badge keeps its ink on the shared muted fill (`neutral`), and
 * a neutral Badge is its ink alone (`text`); else `tinted`.
 */
export declare function badgeDefaultVariant(quiet: boolean, tone: string, series?: string): "tinted" | "neutral" | "text";
/**
 * Badge: inside a quiet region a small `mono` Badge is a tag: a pill set under
 * the caption role, so a method tag reads as a quiet token rather than as loud as
 * the title beside it. Elsewhere it keeps the caption role and its size's radius.
 */
export declare function badgeIsTag(quiet: boolean, mono: boolean, size: string): boolean;
/**
 * Button: at `xs` and below a Button with no emphasis is a `soft` command, a
 * quiet body with the subtle edge (a compact "+ Collection" or "Copy"); else
 * `secondary`. A bare label stays available as an explicit `text`, an explicit
 * `ghost` stays ghost, and IconButton keeps its ghost: its hover fill is the
 * only affordance an icon-only button has.
 */
export declare function buttonDefaultVariant(quiet: boolean, size: string): "secondary" | "soft";
