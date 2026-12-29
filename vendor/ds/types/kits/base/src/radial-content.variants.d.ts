/** What a ring holds in its centre. The Spec owns the type and the gaps at each size; no line is wider than the ring. */
export declare const radialContent: import("tailwind-variants").TVReturnType<{
    [key: string]: {
        [key: string]: import("tailwind-variants").ClassValue | {
            title?: import("tailwind-variants").ClassValue;
            root?: import("tailwind-variants").ClassValue;
            description?: import("tailwind-variants").ClassValue;
            value?: import("tailwind-variants").ClassValue;
        };
    };
} | {
    size: {
        xs: import("tailwind-variants").ClassValue | {
            title?: import("tailwind-variants").ClassValue;
            root?: import("tailwind-variants").ClassValue;
            description?: import("tailwind-variants").ClassValue;
            value?: import("tailwind-variants").ClassValue;
        };
        sm: import("tailwind-variants").ClassValue | {
            title?: import("tailwind-variants").ClassValue;
            root?: import("tailwind-variants").ClassValue;
            description?: import("tailwind-variants").ClassValue;
            value?: import("tailwind-variants").ClassValue;
        };
        md: import("tailwind-variants").ClassValue | {
            title?: import("tailwind-variants").ClassValue;
            root?: import("tailwind-variants").ClassValue;
            description?: import("tailwind-variants").ClassValue;
            value?: import("tailwind-variants").ClassValue;
        };
        lg: import("tailwind-variants").ClassValue | {
            title?: import("tailwind-variants").ClassValue;
            root?: import("tailwind-variants").ClassValue;
            description?: import("tailwind-variants").ClassValue;
            value?: import("tailwind-variants").ClassValue;
        };
        xl: import("tailwind-variants").ClassValue | {
            title?: import("tailwind-variants").ClassValue;
            root?: import("tailwind-variants").ClassValue;
            description?: import("tailwind-variants").ClassValue;
            value?: import("tailwind-variants").ClassValue;
        };
    };
}, {
    root: string;
    title: string;
    value: string;
    description: string;
}, undefined, {
    size: {
        xs: {
            root: string;
            value: string;
        };
        sm: {
            root: string;
            value: string;
        };
        md: {};
        lg: {
            title: string;
            value: string;
            description: string;
        };
        xl: {
            root: string;
            title: string;
            value: string;
            description: string;
        };
    };
}, {
    root: string;
    title: string;
    value: string;
    description: string;
}, import("tailwind-variants").TVReturnType<{
    size: {
        xs: {
            root: string;
            value: string;
        };
        sm: {
            root: string;
            value: string;
        };
        md: {};
        lg: {
            title: string;
            value: string;
            description: string;
        };
        xl: {
            root: string;
            title: string;
            value: string;
            description: string;
        };
    };
}, {
    root: string;
    title: string;
    value: string;
    description: string;
}, undefined, {
    size: {
        xs: {
            root: string;
            value: string;
        };
        sm: {
            root: string;
            value: string;
        };
        md: {};
        lg: {
            title: string;
            value: string;
            description: string;
        };
        xl: {
            root: string;
            title: string;
            value: string;
            description: string;
        };
    };
}, {
    root: string;
    title: string;
    value: string;
    description: string;
}, import("tailwind-variants").TVReturnTypeLike<{
    size: {
        xs: {
            root: string;
            value: string;
        };
        sm: {
            root: string;
            value: string;
        };
        md: {};
        lg: {
            title: string;
            value: string;
            description: string;
        };
        xl: {
            root: string;
            title: string;
            value: string;
            description: string;
        };
    };
}, {
    root: string;
    title: string;
    value: string;
    description: string;
}>>>;
/** The Avatar over the reading at each size. */
export declare const RADIAL_AVATAR_SIZES: {
    readonly xs: "xs";
    readonly sm: "xs";
    readonly md: "sm";
    readonly lg: "md";
    readonly xl: "lg";
};
