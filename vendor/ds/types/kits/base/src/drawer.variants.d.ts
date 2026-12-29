import { type VariantProps } from "./tv";
export declare const DRAWER_SIDES: readonly ["top", "right", "bottom", "left"];
export type DrawerSide = (typeof DRAWER_SIDES)[number];
/** Dialog appearance specialized into an edge-anchored surface. */
export declare const drawer: import("tailwind-variants").TVReturnType<{
    side: Record<"top" | "bottom" | "right" | "left", string>;
    size: {
        xs: "";
        sm: "";
        md: "";
        lg: "";
        xl: "";
    };
}, undefined, string, {} | {} | {} | {} | ({} & {}) | ({} & {}), undefined, import("tailwind-variants").TVReturnType<{} | {} | {}, undefined, "gap-[var(--reddb-spatial-gap-lg)] p-[var(--reddb-spatial-inset-lg)] rounded-none bg-elevation-overlay-surface border border-elevation-overlay-border text-foreground text-body", {} | {}, undefined, import("tailwind-variants").TVReturnTypeLike<unknown, undefined>>>;
export type DrawerVariants = VariantProps<typeof drawer>;
