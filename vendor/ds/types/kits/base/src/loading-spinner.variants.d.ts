import { type VariantProps } from "./tv";
export declare const LOADING_SPINNER_SIZE: {
    readonly xs: {
        readonly root: "[--reddb-glyph-size:var(--reddb-type-caption-glyph-size)] [--reddb-glyph-gap:var(--reddb-type-caption-glyph-gap)]";
        readonly label: "text-caption leading-tight";
    };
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
    readonly xl: {
        readonly root: "[--reddb-glyph-size:var(--reddb-spatial-icon-size-xl)] [--reddb-glyph-gap:var(--reddb-type-body-glyph-gap)]";
        readonly label: "text-body leading-tight";
    };
};
export declare const LOADING_SPINNER_LONE: {
    readonly xs: "size-[var(--reddb-type-caption-glyph-size)]";
    readonly sm: "size-[var(--reddb-spatial-icon-size-sm)]";
    readonly md: "size-[var(--reddb-spatial-icon-size-md)]";
    readonly lg: "size-[var(--reddb-spatial-icon-size-lg)]";
    readonly xl: "size-[calc(var(--reddb-spatial-icon-size-xl)*1.25)]";
};
export declare const LOADING_SPINNER_SLOTS: {
    readonly root: "inline-flex items-center justify-center gap-[var(--reddb-glyph-gap)] text-ink-muted";
    readonly spinner: "shrink-0 motion-safe:animate-spin reddb-activity-loop motion-reduce:animate-pulse text-primary-text";
    readonly track: "fill-none stroke-current opacity-25 motion-reduce:opacity-50";
    readonly head: "fill-none stroke-current";
    readonly label: "";
};
export declare const LOADING_SPINNER_LABEL_HIDDEN: {
    readonly true: {
        readonly label: "sr-only";
    };
    readonly false: {
        readonly label: "";
        readonly spinner: "size-[var(--reddb-glyph-size)]";
    };
};
export declare const LOADING_SPINNER_LONE_COMPOUNDS: {
    size: "xs" | "sm" | "md" | "lg" | "xl";
    labelHidden: boolean;
    class: {
        spinner: "size-[var(--reddb-spatial-icon-size-sm)]" | "size-[var(--reddb-spatial-icon-size-md)]" | "size-[var(--reddb-spatial-icon-size-lg)]" | "size-[var(--reddb-type-caption-glyph-size)]" | "size-[calc(var(--reddb-spatial-icon-size-xl)*1.25)]";
    };
}[];
export declare const loadingSpinner: import("tailwind-variants").TVReturnType<{
    size: {
        readonly xs: {
            readonly root: "[--reddb-glyph-size:var(--reddb-type-caption-glyph-size)] [--reddb-glyph-gap:var(--reddb-type-caption-glyph-gap)]";
            readonly label: "text-caption leading-tight";
        };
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
        readonly xl: {
            readonly root: "[--reddb-glyph-size:var(--reddb-spatial-icon-size-xl)] [--reddb-glyph-gap:var(--reddb-type-body-glyph-gap)]";
            readonly label: "text-body leading-tight";
        };
    };
    labelHidden: {
        readonly true: {
            readonly label: "sr-only";
        };
        readonly false: {
            readonly label: "";
            readonly spinner: "size-[var(--reddb-glyph-size)]";
        };
    };
}, {
    readonly root: "inline-flex items-center justify-center gap-[var(--reddb-glyph-gap)] text-ink-muted";
    readonly spinner: "shrink-0 motion-safe:animate-spin reddb-activity-loop motion-reduce:animate-pulse text-primary-text";
    readonly track: "fill-none stroke-current opacity-25 motion-reduce:opacity-50";
    readonly head: "fill-none stroke-current";
    readonly label: "";
}, undefined, {
    size: {
        readonly xs: {
            readonly root: "[--reddb-glyph-size:var(--reddb-type-caption-glyph-size)] [--reddb-glyph-gap:var(--reddb-type-caption-glyph-gap)]";
            readonly label: "text-caption leading-tight";
        };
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
        readonly xl: {
            readonly root: "[--reddb-glyph-size:var(--reddb-spatial-icon-size-xl)] [--reddb-glyph-gap:var(--reddb-type-body-glyph-gap)]";
            readonly label: "text-body leading-tight";
        };
    };
    labelHidden: {
        readonly true: {
            readonly label: "sr-only";
        };
        readonly false: {
            readonly label: "";
            readonly spinner: "size-[var(--reddb-glyph-size)]";
        };
    };
}, {
    readonly root: "inline-flex items-center justify-center gap-[var(--reddb-glyph-gap)] text-ink-muted";
    readonly spinner: "shrink-0 motion-safe:animate-spin reddb-activity-loop motion-reduce:animate-pulse text-primary-text";
    readonly track: "fill-none stroke-current opacity-25 motion-reduce:opacity-50";
    readonly head: "fill-none stroke-current";
    readonly label: "";
}, import("tailwind-variants").TVReturnTypeLike<{
    size: {
        readonly xs: {
            readonly root: "[--reddb-glyph-size:var(--reddb-type-caption-glyph-size)] [--reddb-glyph-gap:var(--reddb-type-caption-glyph-gap)]";
            readonly label: "text-caption leading-tight";
        };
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
        readonly xl: {
            readonly root: "[--reddb-glyph-size:var(--reddb-spatial-icon-size-xl)] [--reddb-glyph-gap:var(--reddb-type-body-glyph-gap)]";
            readonly label: "text-body leading-tight";
        };
    };
    labelHidden: {
        readonly true: {
            readonly label: "sr-only";
        };
        readonly false: {
            readonly label: "";
            readonly spinner: "size-[var(--reddb-glyph-size)]";
        };
    };
}, {
    readonly root: "inline-flex items-center justify-center gap-[var(--reddb-glyph-gap)] text-ink-muted";
    readonly spinner: "shrink-0 motion-safe:animate-spin reddb-activity-loop motion-reduce:animate-pulse text-primary-text";
    readonly track: "fill-none stroke-current opacity-25 motion-reduce:opacity-50";
    readonly head: "fill-none stroke-current";
    readonly label: "";
}>>;
export type LoadingSpinnerVariants = VariantProps<typeof loadingSpinner>;
