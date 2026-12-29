import { type VariantProps } from "./tv";
/**
 * Token-only anchored surface appearance; positioning and focus remain in Popover.svelte.
 * Its width steps with its size, 12rem at `xs` to 32rem at `xl`, and never exceeds the space the positioner reports beside the anchor
 * (bits-ui and Base UI each publish it), so a surface opened beside a rail on
 * a phone narrows instead of running past the viewport and scrolling the page.
 */
export declare const popover: import("tailwind-variants").TVReturnType<{
    size: {
        xs: "w-48";
        sm: "w-64";
        md: "w-80";
        lg: "w-96";
        xl: "w-128 max-w-[min(var(--container-lg),var(--bits-floating-available-width,var(--available-width,100vw)))]";
    };
}, undefined, string, {
    size: {
        xs: "p-[var(--reddb-spatial-inset-sm)]";
        sm: "p-[var(--reddb-spatial-inset-sm)]";
        md: "";
        lg: "p-[var(--reddb-spatial-inset-lg)]";
        xl: "p-[var(--reddb-spatial-inset-lg)]";
    };
}, undefined, import("tailwind-variants").TVReturnType<{
    size: {
        xs: "p-[var(--reddb-spatial-inset-sm)]";
        sm: "p-[var(--reddb-spatial-inset-sm)]";
        md: "";
        lg: "p-[var(--reddb-spatial-inset-lg)]";
        xl: "p-[var(--reddb-spatial-inset-lg)]";
    };
}, undefined, "p-[var(--reddb-spatial-inset-md)] rounded-lg bg-elevation-overlay-surface border border-elevation-overlay-border", {
    size: {
        xs: "p-[var(--reddb-spatial-inset-sm)]";
        sm: "p-[var(--reddb-spatial-inset-sm)]";
        md: "";
        lg: "p-[var(--reddb-spatial-inset-lg)]";
        xl: "p-[var(--reddb-spatial-inset-lg)]";
    };
}, undefined, import("tailwind-variants").TVReturnTypeLike<{
    size: {
        xs: "p-[var(--reddb-spatial-inset-sm)]";
        sm: "p-[var(--reddb-spatial-inset-sm)]";
        md: "";
        lg: "p-[var(--reddb-spatial-inset-lg)]";
        xl: "p-[var(--reddb-spatial-inset-lg)]";
    };
}, undefined>>>;
export type PopoverVariants = VariantProps<typeof popover>;
/**
 * The stacking layer of an anchored surface's positioned wrapper.
 * A floating surface is positioned by a wrapper, so its layer belongs there: a
 * z-index on the static surface inside does not stack, and a sticky header or
 * a raised region would paint over the open menu.
 */
export declare const floatingLayer: import("tailwind-variants").TVReturnType<{
    layer: {
        dropdown: "z-[var(--reddb-layer-dropdown)]";
        tooltip: "z-[var(--reddb-layer-tooltip)]";
    };
}, undefined, "", {
    layer: {
        dropdown: "z-[var(--reddb-layer-dropdown)]";
        tooltip: "z-[var(--reddb-layer-tooltip)]";
    };
}, undefined, import("tailwind-variants").TVReturnTypeLike<{
    layer: {
        dropdown: "z-[var(--reddb-layer-dropdown)]";
        tooltip: "z-[var(--reddb-layer-tooltip)]";
    };
}, undefined>>;
