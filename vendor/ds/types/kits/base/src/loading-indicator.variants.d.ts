import { type VariantProps } from "./tv";
export declare const loadingIndicator: import("tailwind-variants").TVReturnType<{
    size: {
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
    };
    labelHidden: {
        true: {
            label: string;
        };
        false: {
            label: string;
            spinner: string;
        };
    };
}, {
    root: string;
    spinner: string;
    track: string;
    head: string;
    label: string;
}, undefined, {
    size: {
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
    };
    labelHidden: {
        true: {
            label: string;
        };
        false: {
            label: string;
            spinner: string;
        };
    };
}, {
    root: string;
    spinner: string;
    track: string;
    head: string;
    label: string;
}, import("tailwind-variants").TVReturnTypeLike<{
    size: {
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
    };
    labelHidden: {
        true: {
            label: string;
        };
        false: {
            label: string;
            spinner: string;
        };
    };
}, {
    root: string;
    spinner: string;
    track: string;
    head: string;
    label: string;
}>>;
export type LoadingIndicatorVariants = VariantProps<typeof loadingIndicator>;
export type LoadingIndicatorSize = NonNullable<LoadingIndicatorVariants["size"]>;
export declare const LOADING_INDICATOR_SIZES: readonly LoadingIndicatorSize[];
