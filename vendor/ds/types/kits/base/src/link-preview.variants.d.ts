import { type VariantProps } from "./tv";
/** Link previews reuse the canonical anchored surface instead of restating it. */
export declare const linkPreview: import("tailwind-variants").TVReturnType<{} | {
    size: {};
}, undefined, "select-text", {
    size: {
        xs: "w-48";
        sm: "w-64";
        md: "w-80";
        lg: "w-96";
        xl: "w-128 max-w-[min(var(--container-lg),var(--bits-floating-available-width,var(--available-width,100vw)))]";
    };
} & {
    size: {
        xs: "p-[var(--reddb-spatial-inset-sm)]";
        sm: "p-[var(--reddb-spatial-inset-sm)]";
        md: "";
        lg: "p-[var(--reddb-spatial-inset-lg)]";
        xl: "p-[var(--reddb-spatial-inset-lg)]";
    };
}, undefined, import("tailwind-variants").TVReturnType<{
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
}, undefined>>>>;
export type LinkPreviewVariants = VariantProps<typeof linkPreview>;
