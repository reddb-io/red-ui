import { type VariantProps } from "./tv";
export declare const heading: import("tailwind-variants").TVReturnType<{} | {
    role: {
        display: import("tailwind-variants").ClassValue | {
            base?: import("tailwind-variants").ClassValue;
        };
        title: import("tailwind-variants").ClassValue | {
            base?: import("tailwind-variants").ClassValue;
        };
        heading: import("tailwind-variants").ClassValue | {
            base?: import("tailwind-variants").ClassValue;
        };
    };
}, undefined, "text-balance", {
    role: {
        display: "text-display";
        title: "text-title";
        heading: "text-heading";
    };
}, undefined, import("tailwind-variants").TVReturnType<{
    role: {
        display: "text-display";
        title: "text-title";
        heading: "text-heading";
    };
}, undefined, "text-foreground", {
    role: {
        display: "text-display";
        title: "text-title";
        heading: "text-heading";
    };
}, undefined, import("tailwind-variants").TVReturnTypeLike<{
    role: {
        display: "text-display";
        title: "text-title";
        heading: "text-heading";
    };
}, undefined>>>;
export type HeadingVariants = VariantProps<typeof heading>;
export type HeadingRole = NonNullable<HeadingVariants["role"]>;
export declare const HEADING_ROLES: readonly HeadingRole[];
export declare const HEADING_LEVELS: readonly [1, 2, 3, 4, 5, 6];
export type HeadingLevel = (typeof HEADING_LEVELS)[number];
/** The role a level reads as when none is chosen: a page title, then section headings. */
export declare function defaultHeadingRole(level: HeadingLevel): HeadingRole;
