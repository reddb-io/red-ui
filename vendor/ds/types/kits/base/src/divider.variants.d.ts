import { type VariantProps } from "./tv";
export declare const DIVIDER_ORIENTATIONS: readonly ["horizontal", "vertical"];
export type DividerOrientation = (typeof DIVIDER_ORIENTATIONS)[number];
export declare const divider: import("tailwind-variants").TVReturnType<{
    orientation: {
        vertical: {
            root: string;
        };
    };
}, {
    root: string;
    rule: string;
    label: string;
}, undefined, {
    orientation: {
        horizontal: {
            root: string;
        };
        vertical: {
            root: string;
        };
    };
    labelled: {
        false: {
            root: string;
        };
        true: {
            root: string;
        };
    };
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
            label: string;
        };
        xl: {
            root: string;
            label: string;
        };
    };
}, {
    root: string;
    rule: string;
    label: string;
}, import("tailwind-variants").TVReturnType<{
    orientation: {
        horizontal: {
            root: string;
        };
        vertical: {
            root: string;
        };
    };
    labelled: {
        false: {
            root: string;
        };
        true: {
            root: string;
        };
    };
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
            label: string;
        };
        xl: {
            root: string;
            label: string;
        };
    };
}, {
    root: string;
    rule: string;
    label: string;
}, undefined, {
    orientation: {
        horizontal: {
            root: string;
        };
        vertical: {
            root: string;
        };
    };
    labelled: {
        false: {
            root: string;
        };
        true: {
            root: string;
        };
    };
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
            label: string;
        };
        xl: {
            root: string;
            label: string;
        };
    };
}, {
    root: string;
    rule: string;
    label: string;
}, import("tailwind-variants").TVReturnTypeLike<{
    orientation: {
        horizontal: {
            root: string;
        };
        vertical: {
            root: string;
        };
    };
    labelled: {
        false: {
            root: string;
        };
        true: {
            root: string;
        };
    };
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
            label: string;
        };
        xl: {
            root: string;
            label: string;
        };
    };
}, {
    root: string;
    rule: string;
    label: string;
}>>>;
export type DividerVariants = VariantProps<typeof divider>;
