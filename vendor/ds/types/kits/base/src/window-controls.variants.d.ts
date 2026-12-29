import { type VariantProps } from "./tv";
/**
 * Minimize, maximize and close for a desktop window that draws its own title bar.
 * The buttons fill the bar's height and sit flush with the window edge; close
 * turns to the danger fill on hover, as every desktop does. The Spec owns each
 * button's least height and its glyph; a button is as wide as the control height
 * one step up, a width the Spec has no name for.
 */
export declare const windowControls: import("tailwind-variants").TVReturnType<{
    size: {
        xs: {
            button: string;
        };
        sm: {
            button: string;
        };
        md: {
            button: string;
        };
        lg: {
            button: string;
        };
        xl: {
            button: string;
        };
    };
}, {
    root: string;
    button: string[];
    close: string;
}, undefined, {
    size: {
        xs: {
            button: string;
            glyph: string;
        };
        sm: {
            button: string;
            glyph: string;
        };
        md: {
            button: string;
            glyph: string;
        };
        lg: {
            button: string;
            glyph: string;
        };
        xl: {
            button: string;
            glyph: string;
        };
    };
}, {
    root: string;
    button: string;
    glyph: string;
}, import("tailwind-variants").TVReturnType<{
    size: {
        xs: {
            button: string;
            glyph: string;
        };
        sm: {
            button: string;
            glyph: string;
        };
        md: {
            button: string;
            glyph: string;
        };
        lg: {
            button: string;
            glyph: string;
        };
        xl: {
            button: string;
            glyph: string;
        };
    };
}, {
    root: string;
    button: string;
    glyph: string;
}, undefined, {
    size: {
        xs: {
            button: string;
            glyph: string;
        };
        sm: {
            button: string;
            glyph: string;
        };
        md: {
            button: string;
            glyph: string;
        };
        lg: {
            button: string;
            glyph: string;
        };
        xl: {
            button: string;
            glyph: string;
        };
    };
}, {
    root: string;
    button: string;
    glyph: string;
}, import("tailwind-variants").TVReturnTypeLike<{
    size: {
        xs: {
            button: string;
            glyph: string;
        };
        sm: {
            button: string;
            glyph: string;
        };
        md: {
            button: string;
            glyph: string;
        };
        lg: {
            button: string;
            glyph: string;
        };
        xl: {
            button: string;
            glyph: string;
        };
    };
}, {
    root: string;
    button: string;
    glyph: string;
}>>>;
export type WindowControlsVariants = VariantProps<typeof windowControls>;
