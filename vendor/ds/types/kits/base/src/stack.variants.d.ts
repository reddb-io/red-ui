import { type VariantProps } from "./tv";
export declare const stack: import("tailwind-variants").TVReturnType<{} | {
    direction: {
        column: import("tailwind-variants").ClassValue | {};
        row: import("tailwind-variants").ClassValue | {};
    };
    gap: {
        none: import("tailwind-variants").ClassValue | {};
        sm: import("tailwind-variants").ClassValue | {};
        md: import("tailwind-variants").ClassValue | {};
        lg: import("tailwind-variants").ClassValue | {};
        "layout-sm": import("tailwind-variants").ClassValue | {};
        "layout-md": import("tailwind-variants").ClassValue | {};
        "layout-lg": import("tailwind-variants").ClassValue | {};
        section: import("tailwind-variants").ClassValue | {};
    };
    align: {
        stretch: import("tailwind-variants").ClassValue | {};
        start: import("tailwind-variants").ClassValue | {};
        center: import("tailwind-variants").ClassValue | {};
        end: import("tailwind-variants").ClassValue | {};
        baseline: import("tailwind-variants").ClassValue | {};
    };
    justify: {
        start: import("tailwind-variants").ClassValue | {};
        center: import("tailwind-variants").ClassValue | {};
        end: import("tailwind-variants").ClassValue | {};
        between: import("tailwind-variants").ClassValue | {};
    };
    wrap: {
        false: import("tailwind-variants").ClassValue | {};
        true: import("tailwind-variants").ClassValue | {};
    };
}, undefined, undefined, {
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
}, undefined, import("tailwind-variants").TVReturnType<{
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
}, undefined>>>;
export type StackVariants = VariantProps<typeof stack>;
export type StackGap = NonNullable<StackVariants["gap"]>;
export type StackDirection = NonNullable<StackVariants["direction"]>;
export type StackAlign = NonNullable<StackVariants["align"]>;
export type StackJustify = NonNullable<StackVariants["justify"]>;
export declare const STACK_GAPS: readonly StackGap[];
export declare const STACK_DIRECTIONS: readonly StackDirection[];
export declare const STACK_ALIGNMENTS: readonly StackAlign[];
export declare const STACK_JUSTIFICATIONS: readonly StackJustify[];
