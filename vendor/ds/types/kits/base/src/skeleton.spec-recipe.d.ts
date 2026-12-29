import { type VariantProps } from "./tv";
export declare const skeletonSpec: import("tailwind-variants").TVReturnType<{
    shape: {
        text: "w-full h-[var(--reddb-spatial-control-height-3xs)] rounded-md bg-muted";
        rectangle: "min-h-[var(--reddb-spatial-control-height-lg)] w-full rounded-md bg-muted";
        circle: "rounded-full bg-muted";
    };
    size: {
        xs: "";
        sm: "";
        md: "";
        lg: "";
        xl: "";
    };
}, undefined, "", {
    shape: {
        text: "w-full h-[var(--reddb-spatial-control-height-3xs)] rounded-md bg-muted";
        rectangle: "min-h-[var(--reddb-spatial-control-height-lg)] w-full rounded-md bg-muted";
        circle: "rounded-full bg-muted";
    };
    size: {
        xs: "";
        sm: "";
        md: "";
        lg: "";
        xl: "";
    };
}, undefined, import("tailwind-variants").TVReturnTypeLike<{
    shape: {
        text: "w-full h-[var(--reddb-spatial-control-height-3xs)] rounded-md bg-muted";
        rectangle: "min-h-[var(--reddb-spatial-control-height-lg)] w-full rounded-md bg-muted";
        circle: "rounded-full bg-muted";
    };
    size: {
        xs: "";
        sm: "";
        md: "";
        lg: "";
        xl: "";
    };
}, undefined>>;
export type SkeletonSpecVariants = VariantProps<typeof skeletonSpec>;
export declare const SKELETON_SPEC_SHAPE_OPTIONS: readonly ["text", "rectangle", "circle"];
export declare const SKELETON_SPEC_SIZE_OPTIONS: readonly ["xs", "sm", "md", "lg", "xl"];
