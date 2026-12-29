import type { Tone } from "./tone";
import type { BuiltinIconName } from "./core/icon";
/** The Base Icon each tone leads with when no `leading` visual is given: Callout's set. */
export declare const snackbarMarks: Record<Tone, BuiltinIconName>;
/** The tone's mark at each size: the caption glyph up to `md`. */
export declare const SNACKBAR_MARK_SIZES: {
    readonly xs: "xs";
    readonly sm: "xs";
    readonly md: "xs";
    readonly lg: "sm";
    readonly xl: "md";
};
/** The glyph of a round action at each size. */
export declare const SNACKBAR_EYE_SIZES: {
    readonly xs: "xs";
    readonly sm: "sm";
    readonly md: "md";
    readonly lg: "md";
    readonly xl: "lg";
};
/**
 * The capsule from its Spec (each size's insets, gaps and type role), plus what only the web
 * draws: where it stands, how it comes in and leaves, and the tones.
 */
export declare const snackbar: import("tailwind-variants").TVReturnType<{
    size: {
        xs: {
            action: string;
        };
        sm: {
            action: string;
        };
        md: {
            action: string;
        };
        lg: {
            action: string;
        };
        xl: {
            action: string;
        };
    };
    visible: {
        true: {
            root: string;
        };
        false: {
            root: string;
        };
    };
    motion: {
        "from-top": {
            root: string;
        };
        "from-bottom": {
            root: string;
        };
        "from-left": {
            root: string;
        };
        "from-right": {
            root: string;
        };
        fade: {};
    };
    position: {
        "top-start": {};
        "top-center": {};
        "top-end": {};
        "bottom-start": {};
        "bottom-center": {};
        "bottom-end": {};
    };
    presentation: {
        discreet: {};
        tonal: {};
    };
    tone: {
        neutral: {
            mark: string;
        };
        info: {
            mark: string;
        };
        success: {
            mark: string;
        };
        warning: {
            mark: string;
        };
        danger: {
            mark: string;
        };
    };
    eye: {
        true: {
            action: string;
        };
    };
}, {
    root: string;
    visual: string;
    message: string;
    action: string;
}, undefined, {
    size: {
        xs: {
            root: string;
            visual: string;
        };
        sm: {
            root: string;
            visual: string;
        };
        md: {
            root: string;
            visual: string;
        };
        lg: {
            root: string;
            visual: string;
        };
        xl: {
            root: string;
            visual: string;
        };
    };
}, {
    root: string;
    mark: string;
    visual: string;
    message: string;
}, import("tailwind-variants").TVReturnType<{
    size: {
        xs: {
            root: string;
            visual: string;
        };
        sm: {
            root: string;
            visual: string;
        };
        md: {
            root: string;
            visual: string;
        };
        lg: {
            root: string;
            visual: string;
        };
        xl: {
            root: string;
            visual: string;
        };
    };
}, {
    root: string;
    mark: string;
    visual: string;
    message: string;
}, undefined, {
    size: {
        xs: {
            root: string;
            visual: string;
        };
        sm: {
            root: string;
            visual: string;
        };
        md: {
            root: string;
            visual: string;
        };
        lg: {
            root: string;
            visual: string;
        };
        xl: {
            root: string;
            visual: string;
        };
    };
}, {
    root: string;
    mark: string;
    visual: string;
    message: string;
}, import("tailwind-variants").TVReturnTypeLike<{
    size: {
        xs: {
            root: string;
            visual: string;
        };
        sm: {
            root: string;
            visual: string;
        };
        md: {
            root: string;
            visual: string;
        };
        lg: {
            root: string;
            visual: string;
        };
        xl: {
            root: string;
            visual: string;
        };
    };
}, {
    root: string;
    mark: string;
    visual: string;
    message: string;
}>>>;
/** Scheme-aware foreground and ground for a graphical primary action. */
export declare const snackbarPrimaryEye = "bg-icon-action text-icon-action-ink hover:bg-icon-action-active active:bg-icon-action-active";
