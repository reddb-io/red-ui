import { type VariantProps } from "./tv";
export declare const carousel: import("tailwind-variants").TVReturnType<{
    [key: string]: {
        [key: string]: import("tailwind-variants").ClassValue | {
            root?: import("tailwind-variants").ClassValue;
            slide?: import("tailwind-variants").ClassValue;
            rotation?: import("tailwind-variants").ClassValue;
        };
    };
} | {
    size: {
        xs: import("tailwind-variants").ClassValue | {
            root?: import("tailwind-variants").ClassValue;
            slide?: import("tailwind-variants").ClassValue;
            rotation?: import("tailwind-variants").ClassValue;
        };
        sm: import("tailwind-variants").ClassValue | {
            root?: import("tailwind-variants").ClassValue;
            slide?: import("tailwind-variants").ClassValue;
            rotation?: import("tailwind-variants").ClassValue;
        };
        md: import("tailwind-variants").ClassValue | {
            root?: import("tailwind-variants").ClassValue;
            slide?: import("tailwind-variants").ClassValue;
            rotation?: import("tailwind-variants").ClassValue;
        };
        lg: import("tailwind-variants").ClassValue | {
            root?: import("tailwind-variants").ClassValue;
            slide?: import("tailwind-variants").ClassValue;
            rotation?: import("tailwind-variants").ClassValue;
        };
        xl: import("tailwind-variants").ClassValue | {
            root?: import("tailwind-variants").ClassValue;
            slide?: import("tailwind-variants").ClassValue;
            rotation?: import("tailwind-variants").ClassValue;
        };
    };
}, {
    root: string;
    slide: string;
    rotation: string;
}, undefined, {
    size: {
        xs: {
            controls: string;
            position: string;
        };
        sm: {
            controls: string;
            position: string;
        };
        md: {
            controls: string;
            position: string;
        };
        lg: {
            controls: string;
            position: string;
        };
        xl: {
            controls: string;
            position: string;
        };
    };
}, {
    viewport: string;
    controls: string;
    position: string;
}, import("tailwind-variants").TVReturnType<{
    size: {
        xs: {
            controls: string;
            position: string;
        };
        sm: {
            controls: string;
            position: string;
        };
        md: {
            controls: string;
            position: string;
        };
        lg: {
            controls: string;
            position: string;
        };
        xl: {
            controls: string;
            position: string;
        };
    };
}, {
    viewport: string;
    controls: string;
    position: string;
}, undefined, {
    size: {
        xs: {
            controls: string;
            position: string;
        };
        sm: {
            controls: string;
            position: string;
        };
        md: {
            controls: string;
            position: string;
        };
        lg: {
            controls: string;
            position: string;
        };
        xl: {
            controls: string;
            position: string;
        };
    };
}, {
    viewport: string;
    controls: string;
    position: string;
}, import("tailwind-variants").TVReturnTypeLike<{
    size: {
        xs: {
            controls: string;
            position: string;
        };
        sm: {
            controls: string;
            position: string;
        };
        md: {
            controls: string;
            position: string;
        };
        lg: {
            controls: string;
            position: string;
        };
        xl: {
            controls: string;
            position: string;
        };
    };
}, {
    viewport: string;
    controls: string;
    position: string;
}>>>;
export type CarouselVariants = VariantProps<typeof carousel>;
/** The sizes of a Carousel, relative to Density. `md` is the default. */
export declare const CAROUSEL_SIZES: readonly ["xs", "sm", "md", "lg", "xl"];
export type CarouselSize = (typeof CAROUSEL_SIZES)[number];
