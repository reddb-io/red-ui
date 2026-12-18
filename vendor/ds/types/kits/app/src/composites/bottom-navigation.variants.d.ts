import { type VariantProps } from "@reddb-io/design-system/base/recipes";
export declare const bottomNavigation: import("tailwind-variants").TVReturnType<{
    [key: string]: {
        [key: string]: import("tailwind-variants").ClassValue | {
            root?: import("tailwind-variants").ClassValue;
            item?: import("tailwind-variants").ClassValue;
            list?: import("tailwind-variants").ClassValue;
            face?: import("tailwind-variants").ClassValue;
            badge?: import("tailwind-variants").ClassValue;
            entry?: import("tailwind-variants").ClassValue;
        };
    };
} | {
    [x: string]: {
        [x: string]: import("tailwind-variants").ClassValue | {
            root?: import("tailwind-variants").ClassValue;
            item?: import("tailwind-variants").ClassValue;
            list?: import("tailwind-variants").ClassValue;
            face?: import("tailwind-variants").ClassValue;
            badge?: import("tailwind-variants").ClassValue;
            entry?: import("tailwind-variants").ClassValue;
        };
    };
} | {}, {
    root: string;
    face: string;
    badge: string;
    list: string;
    entry: string;
    item: string;
}, undefined, {
    [key: string]: {
        [key: string]: import("tailwind-variants").ClassValue | {
            root?: import("tailwind-variants").ClassValue;
            item?: import("tailwind-variants").ClassValue;
            list?: import("tailwind-variants").ClassValue;
            face?: import("tailwind-variants").ClassValue;
            badge?: import("tailwind-variants").ClassValue;
            entry?: import("tailwind-variants").ClassValue;
        };
    };
} | {}, {
    root: string;
    face: string;
    badge: string;
    list: string;
    entry: string;
    item: string;
}, import("tailwind-variants").TVReturnTypeLike<unknown, {
    root: string;
    face: string;
    badge: string;
    list: string;
    entry: string;
    item: string;
}>>;
export type BottomNavigationVariants = VariantProps<typeof bottomNavigation>;
