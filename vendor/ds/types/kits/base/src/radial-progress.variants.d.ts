import { type VariantProps } from "./tv";
export declare const radialProgress: import("tailwind-variants").TVReturnType<{
    size: {
        readonly xs: {
            readonly root: "size-[var(--reddb-spatial-control-height-xs)]";
            readonly value: "sr-only";
        };
        readonly sm: {
            readonly root: "size-[max(var(--reddb-spatial-control-height-sm)*2,var(--reddb-type-caption-font-size)*4)]";
            readonly value: "text-caption";
        };
        readonly md: {
            readonly root: "size-[max(var(--reddb-spatial-control-height-md)*2,var(--reddb-type-label-font-size)*4)]";
            readonly value: "text-label";
        };
        readonly lg: {
            readonly root: "size-[max(var(--reddb-spatial-control-height-lg)*2.4,var(--reddb-type-body-font-size)*4)]";
            readonly value: "text-body";
        };
        readonly xl: {
            readonly root: "size-[max(var(--reddb-spatial-control-height-xl)*3,var(--reddb-type-title-font-size)*4)]";
            readonly value: "text-title";
        };
    };
    tone: {
        neutral: {
            indicator: string;
        };
        info: {
            indicator: string;
        };
        success: {
            indicator: string;
        };
        warning: {
            indicator: string;
        };
        danger: {
            indicator: string;
        };
    };
    indeterminate: {
        true: {
            svg: string;
            value: string;
        };
        false: {
            svg: string;
            value: string;
        };
    };
}, {
    root: string;
    svg: string;
    track: string;
    indicator: string;
    value: string;
}, undefined, {
    size: {
        readonly xs: {
            readonly root: "size-[var(--reddb-spatial-control-height-xs)]";
            readonly value: "sr-only";
        };
        readonly sm: {
            readonly root: "size-[max(var(--reddb-spatial-control-height-sm)*2,var(--reddb-type-caption-font-size)*4)]";
            readonly value: "text-caption";
        };
        readonly md: {
            readonly root: "size-[max(var(--reddb-spatial-control-height-md)*2,var(--reddb-type-label-font-size)*4)]";
            readonly value: "text-label";
        };
        readonly lg: {
            readonly root: "size-[max(var(--reddb-spatial-control-height-lg)*2.4,var(--reddb-type-body-font-size)*4)]";
            readonly value: "text-body";
        };
        readonly xl: {
            readonly root: "size-[max(var(--reddb-spatial-control-height-xl)*3,var(--reddb-type-title-font-size)*4)]";
            readonly value: "text-title";
        };
    };
    tone: {
        neutral: {
            indicator: string;
        };
        info: {
            indicator: string;
        };
        success: {
            indicator: string;
        };
        warning: {
            indicator: string;
        };
        danger: {
            indicator: string;
        };
    };
    indeterminate: {
        true: {
            svg: string;
            value: string;
        };
        false: {
            svg: string;
            value: string;
        };
    };
}, {
    root: string;
    svg: string;
    track: string;
    indicator: string;
    value: string;
}, import("tailwind-variants").TVReturnTypeLike<{
    size: {
        readonly xs: {
            readonly root: "size-[var(--reddb-spatial-control-height-xs)]";
            readonly value: "sr-only";
        };
        readonly sm: {
            readonly root: "size-[max(var(--reddb-spatial-control-height-sm)*2,var(--reddb-type-caption-font-size)*4)]";
            readonly value: "text-caption";
        };
        readonly md: {
            readonly root: "size-[max(var(--reddb-spatial-control-height-md)*2,var(--reddb-type-label-font-size)*4)]";
            readonly value: "text-label";
        };
        readonly lg: {
            readonly root: "size-[max(var(--reddb-spatial-control-height-lg)*2.4,var(--reddb-type-body-font-size)*4)]";
            readonly value: "text-body";
        };
        readonly xl: {
            readonly root: "size-[max(var(--reddb-spatial-control-height-xl)*3,var(--reddb-type-title-font-size)*4)]";
            readonly value: "text-title";
        };
    };
    tone: {
        neutral: {
            indicator: string;
        };
        info: {
            indicator: string;
        };
        success: {
            indicator: string;
        };
        warning: {
            indicator: string;
        };
        danger: {
            indicator: string;
        };
    };
    indeterminate: {
        true: {
            svg: string;
            value: string;
        };
        false: {
            svg: string;
            value: string;
        };
    };
}, {
    root: string;
    svg: string;
    track: string;
    indicator: string;
    value: string;
}>>;
export type RadialProgressVariants = VariantProps<typeof radialProgress>;
export type RadialProgressSize = NonNullable<RadialProgressVariants["size"]>;
export declare const RADIAL_PROGRESS_SIZES: readonly RadialProgressSize[];
