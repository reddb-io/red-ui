import { type VariantProps } from "tailwind-variants";
/**
 * Minimize, maximize and close for a desktop window that draws its own title bar.
 * The buttons fill the bar's height and sit flush with the window edge; close
 * turns to the danger fill on hover, as every desktop does.
 */
export declare const windowControls: import("tailwind-variants").TVReturnType<{
    [key: string]: {
        [key: string]: import("tailwind-variants").ClassValue | {
            root?: import("tailwind-variants").ClassValue;
            close?: import("tailwind-variants").ClassValue;
            glyph?: import("tailwind-variants").ClassValue;
            button?: import("tailwind-variants").ClassValue;
        };
    };
} | {
    [x: string]: {
        [x: string]: import("tailwind-variants").ClassValue | {
            root?: import("tailwind-variants").ClassValue;
            close?: import("tailwind-variants").ClassValue;
            glyph?: import("tailwind-variants").ClassValue;
            button?: import("tailwind-variants").ClassValue;
        };
    };
} | {}, {
    root: string;
    button: string[];
    close: string;
    glyph: string;
}, undefined, {
    [key: string]: {
        [key: string]: import("tailwind-variants").ClassValue | {
            root?: import("tailwind-variants").ClassValue;
            close?: import("tailwind-variants").ClassValue;
            glyph?: import("tailwind-variants").ClassValue;
            button?: import("tailwind-variants").ClassValue;
        };
    };
} | {}, {
    root: string;
    button: string[];
    close: string;
    glyph: string;
}, import("tailwind-variants").TVReturnTypeLike<unknown, {
    root: string;
    button: string[];
    close: string;
    glyph: string;
}>>;
export type WindowControlsVariants = VariantProps<typeof windowControls>;
