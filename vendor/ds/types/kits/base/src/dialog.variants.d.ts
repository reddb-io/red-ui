import { type VariantProps } from "./tv";
/**
 * The Dialog's parts from its Spec: the overlay surface and its `lg` rhythm, the
 * heading group, the body and the actions at the end. The surface becomes a column
 * only while open, so a closed `dialog` keeps the user agent's `display: none`.
 */
export declare const dialogParts: import("tailwind-variants").TVReturnType<{} | {
    [x: string]: {
        [x: string]: import("tailwind-variants").ClassValue | {};
    };
} | {
    [x: string]: {
        [x: string]: import("tailwind-variants").ClassValue | {};
    };
} | {
    [x: string]: {
        [x: string]: import("tailwind-variants").ClassValue | {};
    };
} | {
    [x: string]: {
        [x: string]: import("tailwind-variants").ClassValue | {};
    };
} | {
    [x: string]: {
        [x: string]: import("tailwind-variants").ClassValue | {};
    };
} | {}, undefined, undefined, {
    [key: string]: {
        [key: string]: import("tailwind-variants").ClassValue | {
            title?: import("tailwind-variants").ClassValue;
            body?: import("tailwind-variants").ClassValue;
            root?: import("tailwind-variants").ClassValue;
            header?: import("tailwind-variants").ClassValue;
            description?: import("tailwind-variants").ClassValue;
            actions?: import("tailwind-variants").ClassValue;
        };
    };
} | ({
    [key: string]: {
        [key: string]: import("tailwind-variants").ClassValue | {
            title?: import("tailwind-variants").ClassValue;
            body?: import("tailwind-variants").ClassValue;
            root?: import("tailwind-variants").ClassValue;
            header?: import("tailwind-variants").ClassValue;
            description?: import("tailwind-variants").ClassValue;
            actions?: import("tailwind-variants").ClassValue;
        };
    };
} & {}) | ({
    [x: string]: {
        [x: string]: import("tailwind-variants").ClassValue | {
            title?: import("tailwind-variants").ClassValue;
            body?: import("tailwind-variants").ClassValue;
            root?: import("tailwind-variants").ClassValue;
            header?: import("tailwind-variants").ClassValue;
            description?: import("tailwind-variants").ClassValue;
            actions?: import("tailwind-variants").ClassValue;
        };
    };
} & {
    [key: string]: {
        [key: string]: import("tailwind-variants").ClassValue | {
            title?: import("tailwind-variants").ClassValue;
            body?: import("tailwind-variants").ClassValue;
            root?: import("tailwind-variants").ClassValue;
            header?: import("tailwind-variants").ClassValue;
            description?: import("tailwind-variants").ClassValue;
            actions?: import("tailwind-variants").ClassValue;
        };
    };
}) | ({
    [x: string]: {
        [x: string]: import("tailwind-variants").ClassValue | {
            title?: import("tailwind-variants").ClassValue;
            body?: import("tailwind-variants").ClassValue;
            root?: import("tailwind-variants").ClassValue;
            header?: import("tailwind-variants").ClassValue;
            description?: import("tailwind-variants").ClassValue;
            actions?: import("tailwind-variants").ClassValue;
        };
    };
} & {}) | ({} & {
    [key: string]: {
        [key: string]: import("tailwind-variants").ClassValue | {
            title?: import("tailwind-variants").ClassValue;
            body?: import("tailwind-variants").ClassValue;
            root?: import("tailwind-variants").ClassValue;
            header?: import("tailwind-variants").ClassValue;
            description?: import("tailwind-variants").ClassValue;
            actions?: import("tailwind-variants").ClassValue;
        };
    };
}) | ({} & {}), {
    root: string;
    header: string;
    title: string;
    description: string;
    body: string;
    actions: string;
}, import("tailwind-variants").TVReturnType<{
    [key: string]: {
        [key: string]: import("tailwind-variants").ClassValue | {
            title?: import("tailwind-variants").ClassValue;
            body?: import("tailwind-variants").ClassValue;
            root?: import("tailwind-variants").ClassValue;
            header?: import("tailwind-variants").ClassValue;
            description?: import("tailwind-variants").ClassValue;
            actions?: import("tailwind-variants").ClassValue;
        };
    };
} | {
    [x: string]: {
        [x: string]: import("tailwind-variants").ClassValue | {
            title?: import("tailwind-variants").ClassValue;
            body?: import("tailwind-variants").ClassValue;
            root?: import("tailwind-variants").ClassValue;
            header?: import("tailwind-variants").ClassValue;
            description?: import("tailwind-variants").ClassValue;
            actions?: import("tailwind-variants").ClassValue;
        };
    };
} | {}, {
    root: string;
    header: string;
    title: string;
    description: string;
    body: string;
    actions: string;
}, undefined, {
    [key: string]: {
        [key: string]: import("tailwind-variants").ClassValue | {
            title?: import("tailwind-variants").ClassValue;
            body?: import("tailwind-variants").ClassValue;
            root?: import("tailwind-variants").ClassValue;
            header?: import("tailwind-variants").ClassValue;
            description?: import("tailwind-variants").ClassValue;
            actions?: import("tailwind-variants").ClassValue;
        };
    };
} | {}, {
    root: string;
    header: string;
    title: string;
    description: string;
    body: string;
    actions: string;
}, import("tailwind-variants").TVReturnTypeLike<unknown, {
    root: string;
    header: string;
    title: string;
    description: string;
    body: string;
    actions: string;
}>>>;
/**
 * The modal frame the web adds to a Spec's surface: a column while open, the
 * overlay shadow, the scrim behind it. A Drawer shares it on its own Spec.
 */
export declare const dialogFrame: string;
/** Token-only modal surface appearance; behavior remains in Dialog.svelte. Its size is its measure alone: the rhythm inside follows Density. */
export declare const dialog: import("tailwind-variants").TVReturnType<{
    size: {
        xs: "max-w-xs";
        sm: "max-w-sm";
        md: "max-w-lg";
        lg: "max-w-2xl";
        xl: "max-w-[var(--reddb-container-wide)]";
    };
}, undefined, string, {
    size: {
        xs: "max-w-xs";
        sm: "max-w-sm";
        md: "max-w-lg";
        lg: "max-w-2xl";
        xl: "max-w-[var(--reddb-container-wide)]";
    };
}, undefined, import("tailwind-variants").TVReturnTypeLike<{
    size: {
        xs: "max-w-xs";
        sm: "max-w-sm";
        md: "max-w-lg";
        lg: "max-w-2xl";
        xl: "max-w-[var(--reddb-container-wide)]";
    };
}, undefined>>;
/** The standard close control, pinned to the surface's top trailing corner. */
export declare const dialogClose: import("tailwind-variants").TVReturnType<{} | {} | {}, undefined, "absolute top-[var(--reddb-spatial-inset-sm)] right-[var(--reddb-spatial-inset-sm)] w-[var(--reddb-spatial-control-height-sm)] px-0", {} | {}, undefined, import("tailwind-variants").TVReturnTypeLike<unknown, undefined>>;
export type DialogVariants = VariantProps<typeof dialog>;
export type DialogSize = NonNullable<DialogVariants["size"]>;
export declare const DIALOG_SIZES: readonly ["xs", "sm", "md", "lg", "xl"];
