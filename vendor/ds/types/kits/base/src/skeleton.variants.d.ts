import { type VariantProps } from "./tv";
export declare const skeleton: import("tailwind-variants").TVReturnType<{
    shape: {
        readonly text: "h-[var(--reddb-composition-skeleton-3xs,var(--reddb-spatial-control-height-3xs))]";
        readonly rectangle: "";
        readonly circle: "aspect-square shrink-0";
        readonly table: "grid w-full overflow-hidden";
        readonly kpi: "grid w-full overflow-hidden";
        readonly bar: "grid w-full overflow-hidden";
        readonly column: "grid w-full overflow-hidden";
        readonly combo: "grid w-full overflow-hidden";
        readonly line: "grid w-full overflow-hidden";
        readonly area: "grid w-full overflow-hidden";
        readonly pie: "aspect-square w-full max-w-[calc(var(--reddb-composition-skeleton-md,var(--reddb-spatial-control-height-md))*8)]";
        readonly donut: "aspect-square w-full max-w-[calc(var(--reddb-composition-skeleton-md,var(--reddb-spatial-control-height-md))*8)]";
        readonly radial: "aspect-square w-full max-w-[calc(var(--reddb-composition-skeleton-md,var(--reddb-spatial-control-height-md))*8)]";
        readonly candlestick: "grid w-full overflow-hidden";
        readonly scatter: "grid w-full overflow-hidden";
        readonly heatmap: "grid w-full overflow-hidden";
        readonly graph: "grid w-full overflow-hidden";
        readonly list: "grid w-full overflow-hidden";
        readonly document: "grid w-full overflow-hidden";
        readonly card: "grid w-full overflow-hidden";
        readonly detail: "grid w-full overflow-hidden";
    };
    size: {
        readonly xs: string;
        readonly sm: string;
        readonly md: "";
        readonly lg: string;
        readonly xl: string;
    };
    animated: {
        true: "motion-safe:animate-pulse reddb-activity-loop motion-reduce:opacity-75";
        false: "";
    };
    fill: {
        true: "h-full";
        false: "";
    };
}, undefined, "relative min-w-0", {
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
}, undefined, import("tailwind-variants").TVReturnType<{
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
}, undefined>>>;
export type SkeletonVariants = VariantProps<typeof skeleton>;
export type SkeletonShape = NonNullable<SkeletonVariants["shape"]>;
export declare const SKELETON_SHAPES: readonly SkeletonShape[];
