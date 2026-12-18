import type { Tone } from "./tone";
export declare const snackbarMarks: Record<Tone, string>;
export declare const snackbar: import("tailwind-variants").TVReturnType<{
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
    mark: string;
    visual: string;
    message: string;
    action: string;
}, undefined, {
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
    mark: string;
    visual: string;
    message: string;
    action: string;
}, import("tailwind-variants").TVReturnTypeLike<{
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
    mark: string;
    visual: string;
    message: string;
    action: string;
}>>;
/** Scheme-aware foreground and ground for a graphical primary action. */
export declare const snackbarPrimaryEye = "bg-icon-action text-icon-action-ink hover:bg-icon-action-active active:bg-icon-action-active";
