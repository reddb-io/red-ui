import { type VariantProps } from "./tv";
/** Density-owned artwork bounds; the SVG's own viewBox keeps its aspect ratio. */
export declare const stateIllustration: import("tailwind-variants").TVReturnType<{
    size: {
        xs: "w-[calc(var(--reddb-spatial-control-height-md)*3)]";
        sm: "w-[calc(var(--reddb-spatial-control-height-md)*5)]";
        md: "w-[calc(var(--reddb-spatial-control-height-md)*8)]";
        lg: "w-[calc(var(--reddb-spatial-control-height-md)*12)]";
        xl: "w-[calc(var(--reddb-spatial-control-height-md)*16)]";
        full: "w-full";
    };
}, undefined, "block h-auto max-w-full shrink-0", {
    size: {
        xs: "w-[calc(var(--reddb-spatial-control-height-md)*3)]";
        sm: "w-[calc(var(--reddb-spatial-control-height-md)*5)]";
        md: "w-[calc(var(--reddb-spatial-control-height-md)*8)]";
        lg: "w-[calc(var(--reddb-spatial-control-height-md)*12)]";
        xl: "w-[calc(var(--reddb-spatial-control-height-md)*16)]";
        full: "w-full";
    };
}, undefined, import("tailwind-variants").TVReturnTypeLike<{
    size: {
        xs: "w-[calc(var(--reddb-spatial-control-height-md)*3)]";
        sm: "w-[calc(var(--reddb-spatial-control-height-md)*5)]";
        md: "w-[calc(var(--reddb-spatial-control-height-md)*8)]";
        lg: "w-[calc(var(--reddb-spatial-control-height-md)*12)]";
        xl: "w-[calc(var(--reddb-spatial-control-height-md)*16)]";
        full: "w-full";
    };
}, undefined>>;
export type StateIllustrationSize = NonNullable<VariantProps<typeof stateIllustration>["size"]>;
export declare const STATE_ILLUSTRATION_SIZES: readonly ["xs", "sm", "md", "lg", "xl", "full"];
