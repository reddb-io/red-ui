import { type VariantProps } from "./tv";
import { type Tone } from "./tone";
/** The tones a StatusIndicator accepts: the shared vocabulary. */
export declare const STATUS_INDICATOR_TONES: readonly ["neutral", "info", "success", "warning", "danger"];
export type StatusIndicatorTone = Tone;
export declare const statusIndicator: import("tailwind-variants").TVReturnType<{
    tone: Record<"neutral" | "info" | "success" | "warning" | "danger", {
        mark: string;
    }>;
    labelled: {
        true: {
            label: string;
        };
        false: {
            label: string;
        };
    };
}, {
    root: string;
    mark: string;
    label: string;
}, undefined, {
    size: {
        xs: {
            root: string;
            mark: string;
        };
        sm: {
            root: string;
            mark: string;
        };
        md: {};
        lg: {
            root: string;
            mark: string;
        };
        xl: {
            root: string;
            mark: string;
        };
    };
}, {
    root: string;
    mark: string;
    label: string;
}, import("tailwind-variants").TVReturnType<{
    size: {
        xs: {
            root: string;
            mark: string;
        };
        sm: {
            root: string;
            mark: string;
        };
        md: {};
        lg: {
            root: string;
            mark: string;
        };
        xl: {
            root: string;
            mark: string;
        };
    };
}, {
    root: string;
    mark: string;
    label: string;
}, undefined, {
    size: {
        xs: {
            root: string;
            mark: string;
        };
        sm: {
            root: string;
            mark: string;
        };
        md: {};
        lg: {
            root: string;
            mark: string;
        };
        xl: {
            root: string;
            mark: string;
        };
    };
}, {
    root: string;
    mark: string;
    label: string;
}, import("tailwind-variants").TVReturnTypeLike<{
    size: {
        xs: {
            root: string;
            mark: string;
        };
        sm: {
            root: string;
            mark: string;
        };
        md: {};
        lg: {
            root: string;
            mark: string;
        };
        xl: {
            root: string;
            mark: string;
        };
    };
}, {
    root: string;
    mark: string;
    label: string;
}>>>;
export type StatusIndicatorVariants = VariantProps<typeof statusIndicator>;
