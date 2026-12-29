import { type AvatarSpecVariants } from "./avatar.spec-recipe";
import { type VariantProps } from "./tv";
export declare const avatar: import("tailwind-variants").TVReturnType<{
    [key: string]: {
        [key: string]: import("tailwind-variants").ClassValue | {
            root?: import("tailwind-variants").ClassValue;
            fallback?: import("tailwind-variants").ClassValue;
            image?: import("tailwind-variants").ClassValue;
        };
    };
} | {
    size: {
        xs: import("tailwind-variants").ClassValue | {
            root?: import("tailwind-variants").ClassValue;
            fallback?: import("tailwind-variants").ClassValue;
            image?: import("tailwind-variants").ClassValue;
        };
        sm: import("tailwind-variants").ClassValue | {
            root?: import("tailwind-variants").ClassValue;
            fallback?: import("tailwind-variants").ClassValue;
            image?: import("tailwind-variants").ClassValue;
        };
        md: import("tailwind-variants").ClassValue | {
            root?: import("tailwind-variants").ClassValue;
            fallback?: import("tailwind-variants").ClassValue;
            image?: import("tailwind-variants").ClassValue;
        };
        lg: import("tailwind-variants").ClassValue | {
            root?: import("tailwind-variants").ClassValue;
            fallback?: import("tailwind-variants").ClassValue;
            image?: import("tailwind-variants").ClassValue;
        };
        xl: import("tailwind-variants").ClassValue | {
            root?: import("tailwind-variants").ClassValue;
            fallback?: import("tailwind-variants").ClassValue;
            image?: import("tailwind-variants").ClassValue;
        };
    };
}, {
    root: string;
    image: string;
    fallback: string;
}, undefined, {
    size: {
        xs: {
            root: string;
        };
        sm: {
            root: string;
        };
        md: {
            root: string;
        };
        lg: {
            root: string;
        };
        xl: {
            root: string;
        };
    };
}, {
    root: string;
    fallback: string;
}, import("tailwind-variants").TVReturnType<{
    size: {
        xs: {
            root: string;
        };
        sm: {
            root: string;
        };
        md: {
            root: string;
        };
        lg: {
            root: string;
        };
        xl: {
            root: string;
        };
    };
}, {
    root: string;
    fallback: string;
}, undefined, {
    size: {
        xs: {
            root: string;
        };
        sm: {
            root: string;
        };
        md: {
            root: string;
        };
        lg: {
            root: string;
        };
        xl: {
            root: string;
        };
    };
}, {
    root: string;
    fallback: string;
}, import("tailwind-variants").TVReturnTypeLike<{
    size: {
        xs: {
            root: string;
        };
        sm: {
            root: string;
        };
        md: {
            root: string;
        };
        lg: {
            root: string;
        };
        xl: {
            root: string;
        };
    };
}, {
    root: string;
    fallback: string;
}>>>;
export type AvatarVariants = VariantProps<typeof avatar>;
export type AvatarSize = NonNullable<AvatarSpecVariants["size"]>;
export declare const AVATAR_SIZES: readonly ["xs", "sm", "md", "lg", "xl"];
