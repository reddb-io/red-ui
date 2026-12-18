import { type VariantProps } from "./tv";
/** Key-cap size pairs with caption type; `md` steps with Density through the xs control height. */
export declare const kbd: import("tailwind-variants").TVReturnType<{
    size: {
        readonly sm: "h-4 min-w-4 px-1 text-caption leading-tight";
        readonly md: "h-[var(--reddb-spatial-control-height-xs)] min-w-5 px-1.5 text-caption leading-tight";
    };
}, undefined, "inline-flex items-center justify-center rounded-sm border border-muted bg-transparent font-code text-foreground whitespace-nowrap", {
    size: {
        readonly sm: "h-4 min-w-4 px-1 text-caption leading-tight";
        readonly md: "h-[var(--reddb-spatial-control-height-xs)] min-w-5 px-1.5 text-caption leading-tight";
    };
}, undefined, import("tailwind-variants").TVReturnTypeLike<{
    size: {
        readonly sm: "h-4 min-w-4 px-1 text-caption leading-tight";
        readonly md: "h-[var(--reddb-spatial-control-height-xs)] min-w-5 px-1.5 text-caption leading-tight";
    };
}, undefined>>;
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
