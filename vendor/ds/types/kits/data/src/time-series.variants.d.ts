import { type VariantProps } from "@reddb-io/design-system/base/recipes";
/** A TimeSeries' five sizes, each relative to Density; omitted, the layout picks the plot's rows. */
export declare const TIME_SERIES_SIZES: readonly ["xs", "sm", "md", "lg", "xl"];
export type TimeSeriesSize = (typeof TIME_SERIES_SIZES)[number];
export declare const timeSeries: import("tailwind-variants").TVReturnType<{
    [key: string]: {
        [key: string]: import("tailwind-variants").ClassValue | {
            root?: import("tailwind-variants").ClassValue;
            legend?: import("tailwind-variants").ClassValue;
            readout?: import("tailwind-variants").ClassValue;
            swatch?: import("tailwind-variants").ClassValue;
            legendItem?: import("tailwind-variants").ClassValue;
            legendLabel?: import("tailwind-variants").ClassValue;
            readingValue?: import("tailwind-variants").ClassValue;
        };
    };
} | {
    size: {
        xs: import("tailwind-variants").ClassValue | {
            root?: import("tailwind-variants").ClassValue;
            legend?: import("tailwind-variants").ClassValue;
            readout?: import("tailwind-variants").ClassValue;
            swatch?: import("tailwind-variants").ClassValue;
            legendItem?: import("tailwind-variants").ClassValue;
            legendLabel?: import("tailwind-variants").ClassValue;
            readingValue?: import("tailwind-variants").ClassValue;
        };
        sm: import("tailwind-variants").ClassValue | {
            root?: import("tailwind-variants").ClassValue;
            legend?: import("tailwind-variants").ClassValue;
            readout?: import("tailwind-variants").ClassValue;
            swatch?: import("tailwind-variants").ClassValue;
            legendItem?: import("tailwind-variants").ClassValue;
            legendLabel?: import("tailwind-variants").ClassValue;
            readingValue?: import("tailwind-variants").ClassValue;
        };
        md: import("tailwind-variants").ClassValue | {
            root?: import("tailwind-variants").ClassValue;
            legend?: import("tailwind-variants").ClassValue;
            readout?: import("tailwind-variants").ClassValue;
            swatch?: import("tailwind-variants").ClassValue;
            legendItem?: import("tailwind-variants").ClassValue;
            legendLabel?: import("tailwind-variants").ClassValue;
            readingValue?: import("tailwind-variants").ClassValue;
        };
        lg: import("tailwind-variants").ClassValue | {
            root?: import("tailwind-variants").ClassValue;
            legend?: import("tailwind-variants").ClassValue;
            readout?: import("tailwind-variants").ClassValue;
            swatch?: import("tailwind-variants").ClassValue;
            legendItem?: import("tailwind-variants").ClassValue;
            legendLabel?: import("tailwind-variants").ClassValue;
            readingValue?: import("tailwind-variants").ClassValue;
        };
        xl: import("tailwind-variants").ClassValue | {
            root?: import("tailwind-variants").ClassValue;
            legend?: import("tailwind-variants").ClassValue;
            readout?: import("tailwind-variants").ClassValue;
            swatch?: import("tailwind-variants").ClassValue;
            legendItem?: import("tailwind-variants").ClassValue;
            legendLabel?: import("tailwind-variants").ClassValue;
            readingValue?: import("tailwind-variants").ClassValue;
        };
    };
}, {
    root: string;
    legend: string;
    legendItem: string;
    swatch: string;
    legendLabel: string;
    readout: string;
    readingValue: string;
}, undefined, {
    size: {
        xs: {
            readout: string;
        };
        sm: {};
        md: {};
        lg: {};
        xl: {};
    };
}, {
    root: string;
    legend: string;
    legendItem: string;
    legendLabel: string;
    readout: string;
    readingValue: string;
}, import("tailwind-variants").TVReturnType<{
    size: {
        xs: {
            readout: string;
        };
        sm: {};
        md: {};
        lg: {};
        xl: {};
    };
}, {
    root: string;
    legend: string;
    legendItem: string;
    legendLabel: string;
    readout: string;
    readingValue: string;
}, undefined, {
    size: {
        xs: {
            readout: string;
        };
        sm: {};
        md: {};
        lg: {};
        xl: {};
    };
}, {
    root: string;
    legend: string;
    legendItem: string;
    legendLabel: string;
    readout: string;
    readingValue: string;
}, import("tailwind-variants").TVReturnTypeLike<{
    size: {
        xs: {
            readout: string;
        };
        sm: {};
        md: {};
        lg: {};
        xl: {};
    };
}, {
    root: string;
    legend: string;
    legendItem: string;
    legendLabel: string;
    readout: string;
    readingValue: string;
}>>>;
export type TimeSeriesVariants = VariantProps<typeof timeSeries>;
