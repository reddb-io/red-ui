import { type VariantProps } from "./tv";
/**
 * The Spec (section-heading.spec.json) owns the title's and the line's type
 * roles, the space between the parts and the rule under them. In Marketing the
 * display role grows to the Brand display tier with the heading's own
 * container width rather than the window's.
 */
export declare const sectionHeading: import("tailwind-variants").TVReturnType<{
    [key: string]: {
        [key: string]: import("tailwind-variants").ClassValue | {
            root?: import("tailwind-variants").ClassValue;
            description?: import("tailwind-variants").ClassValue;
            actions?: import("tailwind-variants").ClassValue;
            group?: import("tailwind-variants").ClassValue;
        };
    };
} | {
    size: {
        xs: import("tailwind-variants").ClassValue | {
            root?: import("tailwind-variants").ClassValue;
            description?: import("tailwind-variants").ClassValue;
            actions?: import("tailwind-variants").ClassValue;
            group?: import("tailwind-variants").ClassValue;
        };
        sm: import("tailwind-variants").ClassValue | {
            root?: import("tailwind-variants").ClassValue;
            description?: import("tailwind-variants").ClassValue;
            actions?: import("tailwind-variants").ClassValue;
            group?: import("tailwind-variants").ClassValue;
        };
        md: import("tailwind-variants").ClassValue | {
            root?: import("tailwind-variants").ClassValue;
            description?: import("tailwind-variants").ClassValue;
            actions?: import("tailwind-variants").ClassValue;
            group?: import("tailwind-variants").ClassValue;
        };
        lg: import("tailwind-variants").ClassValue | {
            root?: import("tailwind-variants").ClassValue;
            description?: import("tailwind-variants").ClassValue;
            actions?: import("tailwind-variants").ClassValue;
            group?: import("tailwind-variants").ClassValue;
        };
        xl: import("tailwind-variants").ClassValue | {
            root?: import("tailwind-variants").ClassValue;
            description?: import("tailwind-variants").ClassValue;
            actions?: import("tailwind-variants").ClassValue;
            group?: import("tailwind-variants").ClassValue;
        };
        display: import("tailwind-variants").ClassValue | {
            root?: import("tailwind-variants").ClassValue;
            description?: import("tailwind-variants").ClassValue;
            actions?: import("tailwind-variants").ClassValue;
            group?: import("tailwind-variants").ClassValue;
        };
    };
    rule: {
        true: import("tailwind-variants").ClassValue | {
            root?: import("tailwind-variants").ClassValue;
            description?: import("tailwind-variants").ClassValue;
            actions?: import("tailwind-variants").ClassValue;
            group?: import("tailwind-variants").ClassValue;
        };
        false: import("tailwind-variants").ClassValue | {
            root?: import("tailwind-variants").ClassValue;
            description?: import("tailwind-variants").ClassValue;
            actions?: import("tailwind-variants").ClassValue;
            group?: import("tailwind-variants").ClassValue;
        };
    };
}, {
    root: string;
    group: string;
    description: string;
    actions: string;
}, undefined, {
    size: {
        xs: {
            root: string;
            group: string;
            title: string;
            description: string;
            actions: string;
        };
        sm: {
            title: string;
            description: string;
        };
        md: {
            title: string;
        };
        lg: {
            title: string;
        };
        xl: {
            root: string;
            group: string;
            text: string;
            title: string;
            description: string;
        };
        display: {
            title: string;
            description: string;
        };
    };
    rule: {
        true: {
            root: string;
        };
        false: {
            root: string;
        };
    };
}, {
    root: string;
    group: string;
    leading: string;
    text: string;
    title: string;
    description: string;
    actions: string;
}, import("tailwind-variants").TVReturnType<{
    size: {
        xs: {
            root: string;
            group: string;
            title: string;
            description: string;
            actions: string;
        };
        sm: {
            title: string;
            description: string;
        };
        md: {
            title: string;
        };
        lg: {
            title: string;
        };
        xl: {
            root: string;
            group: string;
            text: string;
            title: string;
            description: string;
        };
        display: {
            title: string;
            description: string;
        };
    };
    rule: {
        true: {
            root: string;
        };
        false: {
            root: string;
        };
    };
}, {
    root: string;
    group: string;
    leading: string;
    text: string;
    title: string;
    description: string;
    actions: string;
}, undefined, {
    size: {
        xs: {
            root: string;
            group: string;
            title: string;
            description: string;
            actions: string;
        };
        sm: {
            title: string;
            description: string;
        };
        md: {
            title: string;
        };
        lg: {
            title: string;
        };
        xl: {
            root: string;
            group: string;
            text: string;
            title: string;
            description: string;
        };
        display: {
            title: string;
            description: string;
        };
    };
    rule: {
        true: {
            root: string;
        };
        false: {
            root: string;
        };
    };
}, {
    root: string;
    group: string;
    leading: string;
    text: string;
    title: string;
    description: string;
    actions: string;
}, import("tailwind-variants").TVReturnTypeLike<{
    size: {
        xs: {
            root: string;
            group: string;
            title: string;
            description: string;
            actions: string;
        };
        sm: {
            title: string;
            description: string;
        };
        md: {
            title: string;
        };
        lg: {
            title: string;
        };
        xl: {
            root: string;
            group: string;
            text: string;
            title: string;
            description: string;
        };
        display: {
            title: string;
            description: string;
        };
    };
    rule: {
        true: {
            root: string;
        };
        false: {
            root: string;
        };
    };
}, {
    root: string;
    group: string;
    leading: string;
    text: string;
    title: string;
    description: string;
    actions: string;
}>>>;
export type SectionHeadingVariants = VariantProps<typeof sectionHeading>;
/** The sizes of a SectionHeading, relative to Density, then the Theme's display role. `md` is the default. */
export declare const SECTION_HEADING_SIZES: readonly ["xs", "sm", "md", "lg", "xl", "display"];
export type SectionHeadingSize = (typeof SECTION_HEADING_SIZES)[number];
export declare const SECTION_HEADING_LEVELS: readonly [1, 2, 3, 4, 5, 6];
export type SectionHeadingLevel = (typeof SECTION_HEADING_LEVELS)[number];
