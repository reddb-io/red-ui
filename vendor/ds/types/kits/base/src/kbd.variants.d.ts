import { type VariantProps } from "./tv";
/** `md`, the default, steps with Density through the xs control height. */
export declare const kbd: import("tailwind-variants").TVReturnType<{
    size: {
        readonly xs: "min-w-4 px-1 leading-tight";
        readonly sm: "min-w-4.5 px-1 leading-tight";
        readonly md: "min-w-5 px-1.5 leading-tight";
        readonly lg: "min-w-6 px-2 leading-tight";
        readonly xl: "min-w-7 px-2.5 leading-tight";
    };
}, undefined, "whitespace-nowrap", {
    size: {
        xs: "h-[var(--reddb-spatial-control-height-3xs)]";
        sm: "h-[var(--reddb-spatial-control-height-2xs)]";
        md: "h-[var(--reddb-spatial-control-height-xs)]";
        lg: "h-[var(--reddb-spatial-control-height-sm)]";
        xl: "h-[var(--reddb-spatial-control-height-md)] text-label";
    };
}, undefined, import("tailwind-variants").TVReturnType<{
    size: {
        xs: "h-[var(--reddb-spatial-control-height-3xs)]";
        sm: "h-[var(--reddb-spatial-control-height-2xs)]";
        md: "h-[var(--reddb-spatial-control-height-xs)]";
        lg: "h-[var(--reddb-spatial-control-height-sm)]";
        xl: "h-[var(--reddb-spatial-control-height-md)] text-label";
    };
}, undefined, "inline-flex items-center justify-center rounded-sm bg-transparent border border-muted text-foreground text-caption font-code", {
    size: {
        xs: "h-[var(--reddb-spatial-control-height-3xs)]";
        sm: "h-[var(--reddb-spatial-control-height-2xs)]";
        md: "h-[var(--reddb-spatial-control-height-xs)]";
        lg: "h-[var(--reddb-spatial-control-height-sm)]";
        xl: "h-[var(--reddb-spatial-control-height-md)] text-label";
    };
}, undefined, import("tailwind-variants").TVReturnTypeLike<{
    size: {
        xs: "h-[var(--reddb-spatial-control-height-3xs)]";
        sm: "h-[var(--reddb-spatial-control-height-2xs)]";
        md: "h-[var(--reddb-spatial-control-height-xs)]";
        lg: "h-[var(--reddb-spatial-control-height-sm)]";
        xl: "h-[var(--reddb-spatial-control-height-md)] text-label";
    };
}, undefined>>>;
/** A multi-key chord; only the inter-cap gap routes through Density. */
export declare const kbdChord: import("tailwind-variants").TVReturnType<{
    [key: string]: {
        [key: string]: import("tailwind-variants").ClassValue | {
            root?: import("tailwind-variants").ClassValue;
            separator?: import("tailwind-variants").ClassValue;
        };
    };
} | {
    [x: string]: {
        [x: string]: import("tailwind-variants").ClassValue | {
            root?: import("tailwind-variants").ClassValue;
            separator?: import("tailwind-variants").ClassValue;
        };
    };
} | {}, {
    root: string;
    separator: string;
}, undefined, {
    [key: string]: {
        [key: string]: import("tailwind-variants").ClassValue | {
            root?: import("tailwind-variants").ClassValue;
            separator?: import("tailwind-variants").ClassValue;
        };
    };
} | {}, {
    root: string;
    separator: string;
}, import("tailwind-variants").TVReturnTypeLike<unknown, {
    root: string;
    separator: string;
}>>;
export type KbdVariants = VariantProps<typeof kbd>;
export type KbdSize = NonNullable<KbdVariants["size"]>;
export declare const KBD_SIZES: readonly KbdSize[];
