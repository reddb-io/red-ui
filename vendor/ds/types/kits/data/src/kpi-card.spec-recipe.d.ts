import { type VariantProps } from "@reddb-io/design-system/base/recipes";
export declare const kpiCardSpec: import("tailwind-variants").TVReturnType<{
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
}>>;
export type KpiCardSpecVariants = VariantProps<typeof kpiCardSpec>;
