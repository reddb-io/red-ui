import { type VariantProps } from "tailwind-variants";
export declare const storeNavigation: import("tailwind-variants").TVReturnType<{
    [key: string]: {
        [key: string]: import("tailwind-variants").ClassValue | {
            root?: import("tailwind-variants").ClassValue;
            announcement?: import("tailwind-variants").ClassValue;
            navbar?: import("tailwind-variants").ClassValue;
        };
    };
} | {
    [x: string]: {
        [x: string]: import("tailwind-variants").ClassValue | {
            root?: import("tailwind-variants").ClassValue;
            announcement?: import("tailwind-variants").ClassValue;
            navbar?: import("tailwind-variants").ClassValue;
        };
    };
} | {}, {
    root: string;
    announcement: string;
    navbar: string;
}, undefined, {
    [key: string]: {
        [key: string]: import("tailwind-variants").ClassValue | {
            root?: import("tailwind-variants").ClassValue;
            announcement?: import("tailwind-variants").ClassValue;
            navbar?: import("tailwind-variants").ClassValue;
        };
    };
} | {}, {
    root: string;
    announcement: string;
    navbar: string;
}, import("tailwind-variants").TVReturnTypeLike<unknown, {
    root: string;
    announcement: string;
    navbar: string;
}>>;
export type StoreNavigationVariants = VariantProps<typeof storeNavigation>;
