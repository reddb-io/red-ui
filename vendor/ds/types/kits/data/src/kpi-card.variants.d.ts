import { type Tone } from "@reddb-io/design-system/base/recipes";
import { type VariantProps } from "@reddb-io/design-system/base/recipes";
export declare const kpiCard: import("tailwind-variants").TVReturnType<{
    layout: {
        default: {};
        compact: {
            root: string;
            value: string;
            label: string;
            delta: string;
            details: string;
            sparkline: string;
        };
    };
    trend: {
        true: {};
    };
    tone: {
        neutral: {
            label: string;
            description: string;
        };
        success: {
            root: string;
        };
        warning: {
            root: string;
        };
        danger: {
            root: string;
        };
        info: {
            root: string;
        };
    };
    /** The delta's meaning under the card's polarity, never its bare sign. */
    sentiment: {
        improvement: {};
        regression: {};
        neutral: {};
    };
}, {
    reading: string;
    details: string;
    label: string;
    value: string;
    delta: string;
    context: string;
    description: string;
    action: string;
}, undefined, {
    [key: string]: {
        [key: string]: import("tailwind-variants").ClassValue | {
            label?: import("tailwind-variants").ClassValue;
            root?: import("tailwind-variants").ClassValue;
            value?: import("tailwind-variants").ClassValue;
            sparkline?: import("tailwind-variants").ClassValue;
        };
    };
} | ({
    [key: string]: {
        [key: string]: import("tailwind-variants").ClassValue | {
            label?: import("tailwind-variants").ClassValue;
            root?: import("tailwind-variants").ClassValue;
            value?: import("tailwind-variants").ClassValue;
            sparkline?: import("tailwind-variants").ClassValue;
        };
    };
} & {}) | ({
    [x: string]: {
        [x: string]: import("tailwind-variants").ClassValue | {
            label?: import("tailwind-variants").ClassValue;
            root?: import("tailwind-variants").ClassValue;
            value?: import("tailwind-variants").ClassValue;
            sparkline?: import("tailwind-variants").ClassValue;
        };
    };
} & {
    [key: string]: {
        [key: string]: import("tailwind-variants").ClassValue | {
            label?: import("tailwind-variants").ClassValue;
            root?: import("tailwind-variants").ClassValue;
            value?: import("tailwind-variants").ClassValue;
            sparkline?: import("tailwind-variants").ClassValue;
        };
    };
}) | ({
    [x: string]: {
        [x: string]: import("tailwind-variants").ClassValue | {
            label?: import("tailwind-variants").ClassValue;
            root?: import("tailwind-variants").ClassValue;
            value?: import("tailwind-variants").ClassValue;
            sparkline?: import("tailwind-variants").ClassValue;
        };
    };
} & {}) | ({} & {
    [key: string]: {
        [key: string]: import("tailwind-variants").ClassValue | {
            label?: import("tailwind-variants").ClassValue;
            root?: import("tailwind-variants").ClassValue;
            value?: import("tailwind-variants").ClassValue;
            sparkline?: import("tailwind-variants").ClassValue;
        };
    };
}) | ({} & {}), {
    root: string;
    label: string;
    value: string;
    sparkline: string;
}, import("tailwind-variants").TVReturnType<{
    [key: string]: {
        [key: string]: import("tailwind-variants").ClassValue | {
            label?: import("tailwind-variants").ClassValue;
            root?: import("tailwind-variants").ClassValue;
            value?: import("tailwind-variants").ClassValue;
            sparkline?: import("tailwind-variants").ClassValue;
        };
    };
} | {
    [x: string]: {
        [x: string]: import("tailwind-variants").ClassValue | {
            label?: import("tailwind-variants").ClassValue;
            root?: import("tailwind-variants").ClassValue;
            value?: import("tailwind-variants").ClassValue;
            sparkline?: import("tailwind-variants").ClassValue;
        };
    };
} | {}, {
    root: string;
    label: string;
    value: string;
    sparkline: string;
}, undefined, {
    [key: string]: {
        [key: string]: import("tailwind-variants").ClassValue | {
            label?: import("tailwind-variants").ClassValue;
            root?: import("tailwind-variants").ClassValue;
            value?: import("tailwind-variants").ClassValue;
            sparkline?: import("tailwind-variants").ClassValue;
        };
    };
} | {}, {
    root: string;
    label: string;
    value: string;
    sparkline: string;
}, import("tailwind-variants").TVReturnTypeLike<unknown, {
    root: string;
    label: string;
    value: string;
    sparkline: string;
}>>>;
export type KpiCardVariants = VariantProps<typeof kpiCard>;
/** The tones a KpiCard accepts: the shared vocabulary Base exports. */
export type KpiCardTone = Tone;
/** The tones a KpiCard accepts, in the shared order. */
export declare const KPI_CARD_TONES: readonly ["neutral", "info", "success", "warning", "danger"];
