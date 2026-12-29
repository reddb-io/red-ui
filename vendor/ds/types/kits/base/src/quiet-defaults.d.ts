import { type QuietDefaults, type RegionDensity, type RegionTheme } from "./core/quiet-defaults";
type RegionAxes = {
    theme?: RegionTheme;
    density?: RegionDensity;
};
/**
 * Provide a region's Theme and Density to the components inside it, so they
 * resolve an unset emphasis to its quiet form at Tiny in the Application
 * Theme. `AppearanceRegion` calls this; a product that writes `data-theme` and
 * `data-density` itself calls it beside them to opt in. Pass a function to
 * follow axes that change. Unset axes inherit the parent region's.
 */
export declare function setQuietDefaults(axes: RegionAxes | (() => RegionAxes)): QuietDefaults;
/** The nearest region's axes, or `undefined` outside any provider (today's loud defaults). */
export declare function getQuietDefaults(): QuietDefaults | undefined;
export {};
