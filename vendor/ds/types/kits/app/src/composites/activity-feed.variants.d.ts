import { type VariantProps } from "@reddb-io/design-system/base/recipes";
/** Token-only extension seam over the canonical Base Timeline, which owns the space between entries at each size. */
export declare const activityFeed: import("tailwind-variants").TVReturnType<{
    [key: string]: {
        [key: string]: import("tailwind-variants").ClassValue | {
            root?: import("tailwind-variants").ClassValue;
        };
    };
} | {
    [x: string]: {
        [x: string]: import("tailwind-variants").ClassValue | {
            root?: import("tailwind-variants").ClassValue;
        };
    };
} | {}, {
    root: string;
}, undefined, {
    [key: string]: {
        [key: string]: import("tailwind-variants").ClassValue | {
            root?: import("tailwind-variants").ClassValue;
        };
    };
} | {}, {
    root: string;
}, import("tailwind-variants").TVReturnTypeLike<unknown, {
    root: string;
}>>;
export type ActivityFeedVariants = VariantProps<typeof activityFeed>;
