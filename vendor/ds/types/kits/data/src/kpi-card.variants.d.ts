import { type VariantProps } from "@reddb-io/design-system/base/recipes";
/** A KpiCard's five sizes, each relative to Density; `md` is the default card. */
export declare const KPI_CARD_SIZES: readonly ["xs", "sm", "md", "lg", "xl"];
export type KpiCardSize = (typeof KPI_CARD_SIZES)[number];
export declare const kpiCard: import("tailwind-variants").TVReturnType<{
    layout: {
        default: {};
        compact: {
            root: string;
            value: string;
            label: string;
            delta: string;
            reading: string;
            description: string;
            sparkline: string;
        };
    };
    trend: {
        true: {};
    };
    tone: {
        info: object;
        success: object;
        warning: object;
        danger: object;
        primary: object;
        secondary: object;
        neutral: {
            label: string;
            description: string;
        };
    };
    /** How strongly a tone is drawn. */
    variant: {
        tinted: {};
        filled: {};
    };
    tick: {
        up: {
            tick: string;
        };
        down: {
            tick: string;
        };
        flat: {};
    };
    /** The delta's meaning under the card's polarity, never its bare sign. */
    sentiment: {
        improvement: {};
        regression: {};
        neutral: {};
    };
}, {
    root: string;
    sparkline: string;
    reading: string;
    details: string;
    label: string;
    value: string;
    delta: string;
    context: string;
    description: string;
    tick: string;
    progress: string;
    bar: string;
    action: string;
    head: string;
    headRow: string;
    part: string;
    separator: string;
}, undefined, {
    size: {
        xs: {
            root: string;
            value: string;
        };
        sm: {
            root: string;
        };
        md: {};
        lg: {
            root: string;
        };
        xl: {
            root: string;
            value: string;
        };
    };
}, {
    root: string;
    label: string;
    value: string;
    sparkline: string;
}, import("tailwind-variants").TVReturnType<{
    size: {
        xs: {
            root: string;
            value: string;
        };
        sm: {
            root: string;
        };
        md: {};
        lg: {
            root: string;
        };
        xl: {
            root: string;
            value: string;
        };
    };
}, {
    root: string;
    label: string;
    value: string;
    sparkline: string;
}, undefined, {
    size: {
        xs: {
            root: string;
            value: string;
        };
        sm: {
            root: string;
        };
        md: {};
        lg: {
            root: string;
        };
        xl: {
            root: string;
            value: string;
        };
    };
}, {
    root: string;
    label: string;
    value: string;
    sparkline: string;
}, import("tailwind-variants").TVReturnTypeLike<{
    size: {
        xs: {
            root: string;
            value: string;
        };
        sm: {
            root: string;
        };
        md: {};
        lg: {
            root: string;
        };
        xl: {
            root: string;
            value: string;
        };
    };
}, {
    root: string;
    label: string;
    value: string;
    sparkline: string;
}>>>;
export type KpiCardVariants = VariantProps<typeof kpiCard>;
/** The tones a KpiCard accepts: the shared vocabulary Base exports, then the two that say how much a metric matters. */
export declare const KPI_CARD_TONES: readonly ["neutral", "info", "success", "warning", "danger", "primary", "secondary"];
export type KpiCardTone = (typeof KPI_CARD_TONES)[number];
/** How strongly a KpiCard draws its tone: a tint under the page's ink, or a solid fill. */
export declare const KPI_CARD_VARIANTS: readonly ["tinted", "filled"];
export type KpiCardVariant = (typeof KPI_CARD_VARIANTS)[number];
