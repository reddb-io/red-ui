import { type VariantProps } from "./tv";
export declare const stackSpec: import("tailwind-variants").TVReturnType<{
    direction: {
        column: "flex-col";
        row: "flex-row";
    };
    gap: {
        none: "gap-0";
        sm: "gap-[var(--reddb-spatial-gap-sm)]";
        md: "gap-[var(--reddb-spatial-gap-md)]";
        lg: "gap-[var(--reddb-spatial-gap-lg)]";
        "layout-sm": "gap-[var(--reddb-spatial-layout-gap-sm)]";
        "layout-md": "gap-[var(--reddb-spatial-layout-gap-md)]";
        "layout-lg": "gap-[var(--reddb-spatial-layout-gap-lg)]";
        section: "gap-[var(--reddb-spatial-section-gap)]";
    };
    align: {
        stretch: "";
        start: "items-start";
        center: "items-center";
        end: "items-end";
        baseline: "items-baseline";
    };
    justify: {
        start: "";
        center: "justify-center";
        end: "justify-end";
        between: "justify-between";
    };
    wrap: {
        false: "";
        true: "flex-wrap";
    };
}, undefined, "flex min-w-0", {
    direction: {
        column: "flex-col";
        row: "flex-row";
    };
    gap: {
        none: "gap-0";
        sm: "gap-[var(--reddb-spatial-gap-sm)]";
        md: "gap-[var(--reddb-spatial-gap-md)]";
        lg: "gap-[var(--reddb-spatial-gap-lg)]";
        "layout-sm": "gap-[var(--reddb-spatial-layout-gap-sm)]";
        "layout-md": "gap-[var(--reddb-spatial-layout-gap-md)]";
        "layout-lg": "gap-[var(--reddb-spatial-layout-gap-lg)]";
        section: "gap-[var(--reddb-spatial-section-gap)]";
    };
    align: {
        stretch: "";
        start: "items-start";
        center: "items-center";
        end: "items-end";
        baseline: "items-baseline";
    };
    justify: {
        start: "";
        center: "justify-center";
        end: "justify-end";
        between: "justify-between";
    };
    wrap: {
        false: "";
        true: "flex-wrap";
    };
}, undefined, import("tailwind-variants").TVReturnTypeLike<{
    direction: {
        column: "flex-col";
        row: "flex-row";
    };
    gap: {
        none: "gap-0";
        sm: "gap-[var(--reddb-spatial-gap-sm)]";
        md: "gap-[var(--reddb-spatial-gap-md)]";
        lg: "gap-[var(--reddb-spatial-gap-lg)]";
        "layout-sm": "gap-[var(--reddb-spatial-layout-gap-sm)]";
        "layout-md": "gap-[var(--reddb-spatial-layout-gap-md)]";
        "layout-lg": "gap-[var(--reddb-spatial-layout-gap-lg)]";
        section: "gap-[var(--reddb-spatial-section-gap)]";
    };
    align: {
        stretch: "";
        start: "items-start";
        center: "items-center";
        end: "items-end";
        baseline: "items-baseline";
    };
    justify: {
        start: "";
        center: "justify-center";
        end: "justify-end";
        between: "justify-between";
    };
    wrap: {
        false: "";
        true: "flex-wrap";
    };
}, undefined>>;
export type StackSpecVariants = VariantProps<typeof stackSpec>;
export declare const STACK_SPEC_DIRECTION_OPTIONS: readonly ["column", "row"];
export declare const STACK_SPEC_GAP_OPTIONS: readonly ["none", "sm", "md", "lg", "layout-sm", "layout-md", "layout-lg", "section"];
export declare const STACK_SPEC_ALIGN_OPTIONS: readonly ["stretch", "start", "center", "end", "baseline"];
export declare const STACK_SPEC_JUSTIFY_OPTIONS: readonly ["start", "center", "end", "between"];
